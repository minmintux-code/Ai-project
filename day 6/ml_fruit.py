import math

# 1. Training data: ((weight_in_grams, width_in_cm), label)
train = [
    ((150, 7.0), "apple"),
    ((170, 7.4), "apple"),
    ((140, 6.8), "apple"),
    ((110, 4.0), "banana"),
    ((120, 3.8), "banana"),
    ((105, 4.2), "banana"),
]


# 2. Nearest-neighbour prediction function
def predict(features):
    closest_distance = float("inf")
    best_label = ""

    for train_features, label in train:
        distance = math.dist(features, train_features)
        if distance < closest_distance:
            closest_distance = distance
            best_label = label

    return best_label


# 3. Three unseen testing examples
test = [
    ((160, 7.2), "apple"),
    ((115, 3.9), "banana"),
    ((135, 4.1), "banana"),
]

# 4. Run predictions and count correct answers
correct = 0

for features, real_label in test:
    guess = predict(features)
    print(f"{features} guess: {guess} | real: {real_label}")
    if guess == real_label:
        correct += 1

# 5. Display final score
print(f"Score: {correct} of {len(test)}")
