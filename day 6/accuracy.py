from __future__ import annotations

import numpy as np
from sklearn.datasets import make_classification
from sklearn.ensemble import HistGradientBoostingClassifier, RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
from sklearn.model_selection import GridSearchCV, StratifiedKFold, cross_val_score, train_test_split
from sklearn.neighbors import KNeighborsClassifier
from sklearn.neural_network import MLPClassifier
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC

FEATURE_SCALES = np.array(
    [1000.0, 0.01, 500.0, 0.05, 250.0, 1.0, 100.0, 0.1, 2000.0, 0.02, 50.0, 5.0]
)
CLASS_NAMES = ["Class A", "Class B", "Class C"]


def build_synthetic_dataset(n_samples=4000, random_state=42):
    X, y = make_classification(
        n_samples=n_samples,
        n_features=len(FEATURE_SCALES),
        n_informative=8,
        n_redundant=2,
        n_repeated=0,
        n_classes=len(CLASS_NAMES),
        n_clusters_per_class=2,
        class_sep=2.6,
        flip_y=0.002,
        random_state=random_state,
    )
    return X * FEATURE_SCALES, y


def build_candidate_pipelines(random_state=42):
    return {
        "KNN (unscaled baseline)": Pipeline([
            ("model", KNeighborsClassifier(n_neighbors=7)),
        ]),
        "StandardScaler + LogisticRegression": Pipeline([
            ("scaler", StandardScaler()),
            ("model", LogisticRegression(max_iter=1000, random_state=random_state)),
        ]),
        "StandardScaler + KNN": Pipeline([
            ("scaler", StandardScaler()),
            ("model", KNeighborsClassifier(n_neighbors=7)),
        ]),
        "StandardScaler + RandomForest": Pipeline([
            ("scaler", StandardScaler()),
            ("model", RandomForestClassifier(n_estimators=200, random_state=random_state)),
        ]),
        "StandardScaler + HistGradientBoosting": Pipeline([
            ("scaler", StandardScaler()),
            ("model", HistGradientBoostingClassifier(max_iter=200, random_state=random_state)),
        ]),
        "StandardScaler + MLP": Pipeline([
            ("scaler", StandardScaler()),
            ("model", MLPClassifier(
                hidden_layer_sizes=(128, 64),
                max_iter=500,
                early_stopping=True,
                random_state=random_state,
            )),
        ]),
        "StandardScaler + SVM (RBF)": Pipeline([
            ("scaler", StandardScaler()),
            ("model", SVC(kernel="rbf", C=10.0, gamma="scale", random_state=random_state)),
        ]),
    }


def tune_svm_on_training_set(X_train, y_train, cv, random_state=42):
    pipe = Pipeline([
        ("scaler", StandardScaler()),
        ("model", SVC(kernel="rbf", random_state=random_state)),
    ])

    param_grid = {
        "model__C": [1.0, 5.0, 10.0, 25.0],
        "model__gamma": ["scale", 0.05, 0.1],
    }

    search = GridSearchCV(pipe, param_grid=param_grid, cv=cv, scoring="accuracy")
    search.fit(X_train, y_train)

    best_idx = search.best_index_
    mean_acc = float(search.cv_results_["mean_test_score"][best_idx])
    std_acc = float(search.cv_results_["std_test_score"][best_idx])

    return search.best_estimator_, mean_acc, std_acc


def select_best_model(X_train, y_train, candidates, n_splits=5, random_state=42):
    cv = StratifiedKFold(
        n_splits=n_splits,
        shuffle=True,
        random_state=random_state,
    )

    cv_results = {}

    for name, pipeline in candidates.items():
        scores = cross_val_score(
            pipeline,
            X_train,
            y_train,
            cv=cv,
            scoring="accuracy",
        )
        cv_results[name] = (float(scores.mean()), float(scores.std()))

    tuned_svm, svm_mean, svm_std = tune_svm_on_training_set(
        X_train, y_train, cv, random_state
    )

    tuned_name = "StandardScaler + Tuned SVM (RBF)"
    cv_results[tuned_name] = (svm_mean, svm_std)
    candidates[tuned_name] = tuned_svm

    best_name = max(cv_results, key=lambda k: cv_results[k][0])
    best_pipeline = candidates[best_name]

    if best_name != tuned_name:
        best_pipeline.fit(X_train, y_train)

    return best_name, best_pipeline, cv_results


def evaluate_and_report(best_name, model, cv_results, X_test, y_test):
    print("5-Fold Stratified CV Accuracy:")

    for name, (mean_acc, std_acc) in cv_results.items():
        print(
            f"{name:<38s}: "
            f"{mean_acc * 100:6.2f}% (+/- {std_acc * 100:.2f}%)"
        )

    y_pred = model.predict(X_test)
    test_acc = float(accuracy_score(y_test, y_pred))

    print(f"\nSelected Model: {best_name}")
    print(f"Estimator Config: {model.named_steps['model']}")
    print(f"Held-Out Test Accuracy: {test_acc * 100:.2f}%")

    print("\nConfusion Matrix:")
    print(confusion_matrix(y_test, y_pred))

    print("\nClassification Report:")
    print(classification_report(
        y_test,
        y_pred,
        target_names=CLASS_NAMES,
        digits=4,
    ))

    print("Sample Held-Out Predictions:")

    for idx in range(5):
        pred_label = CLASS_NAMES[int(y_pred[idx])]
        true_label = CLASS_NAMES[int(y_test[idx])]
        print(f"Sample #{idx}: predicted={pred_label} | actual={true_label}")

    return test_acc


def main():
    X, y = build_synthetic_dataset(n_samples=4000, random_state=42)

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.2,
        stratify=y,
        random_state=42,
    )

    candidates = build_candidate_pipelines(random_state=42)

    best_name, best_model, cv_results = select_best_model(
        X_train,
        y_train,
        candidates,
        n_splits=5,
        random_state=42,
    )

    evaluate_and_report(
        best_name,
        best_model,
        cv_results,
        X_test,
        y_test,
    )


if __name__ == "__main__":
    main()