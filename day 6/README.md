# Day 6: Machine Learning and Deep Learning

## Objective
Learn and implement foundational Machine Learning and Deep Learning concepts from scratch in Python:
1. **Supervised Learning (Classification):** Nearest-Neighbour fruit classifier (`ml_fruit.py`).
2. **Unsupervised Learning (Clustering):** Iterative student study-hours clustering (`ml_groups.py`).
3. **Image Classification:** Practical experiment with Google Teachable Machine (Pen vs. Book).
4. **Deep Learning:** Understanding neural networks (input, hidden, and output layers) using handwritten digit recognition (`0`–`9`).

---

## Concepts Learned
- **Artificial Intelligence & Machine Learning:** Teaching computers to learn patterns from data instead of hardcoding every rule.
- **Supervised Learning & Classification:** Learning from labeled examples (`train`) and predicting categories (`"apple"` or `"banana"`) on unseen `test` data.
- **Feature Scaling:** Why mixing units like grams (`105–170`) and centimetres (`3.8–7.4`) affects raw Euclidean distance (`math.dist()`).
- **Unsupervised Learning & Clustering:** Grouping unlabeled data (`hours`) into natural clusters by repeatedly assigning points to the nearest centre (`abs()`) and updating centres using averages.
- **Deep Learning & Neural Networks:** Multi-layer networks where early hidden layers detect edges and later layers combine them into shapes before predicting classes in the output layer.

---

## Project Structure
```text
day 6/
├── ml_fruit.py
├── ml_groups.py
└── README.md
```

---

## How to Execute the Programs

Make sure Python 3.8+ is installed (for `math.dist()`), then run from inside the `day 6` folder:

```bash
python ml_fruit.py
python ml_groups.py
```

---

## Sample Outputs

### 1. `python ml_fruit.py`
```text
(160, 7.2) guess: apple | real: apple
(115, 3.9) guess: banana | real: banana
(135, 4.1) guess: apple | real: banana
Score: 2 of 3
```

### 2. `python ml_groups.py`
```text
Round 1:
  Group 1: [1] -> New Centre 1: 1.00
  Group 2: [2, 2, 3, 9, 10, 11, 12] -> New Centre 2: 7.00
Round 2:
  Group 1: [1, 2, 2, 3] -> New Centre 1: 2.00
  Group 2: [9, 10, 11, 12] -> New Centre 2: 10.50
Round 3:
  Group 1: [1, 2, 2, 3] -> New Centre 1: 2.00
  Group 2: [9, 10, 11, 12] -> New Centre 2: 10.50
Round 4:
  Group 1: [1, 2, 2, 3] -> New Centre 1: 2.00
  Group 2: [9, 10, 11, 12] -> New Centre 2: 10.50

Final Groups:
Group 1: [1, 2, 2, 3]
Group 2: [9, 10, 11, 12]
```

---

## Teachable Machine Experiment Results (Pen vs. Book)
- **Platform:** https://teachablemachine.withgoogle.com/ (Image Project)
- **Training Dataset:**
  - Class 1 (`Pen`): 30 images (varied angles, backgrounds, lighting; no human faces)
  - Class 2 (`Book`): 30 images (varied angles, backgrounds, lighting; no human faces)
- **Testing Protocol:** 10 unseen test images
- **Accuracy Formula:** `Accuracy = (Correct Predictions / 10) * 100`
- **Recorded Results:** _Pending manual webcam test run_ (`Correct: _ / 10`, `Accuracy: _%`)
