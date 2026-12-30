# Day 6: Machine Learning and Deep Learning Notes

## 1. Supervised Learning (`ml_fruit.py`)
- Uses labelled training examples `(weight_g, width_cm) -> label`.
- Predicts by copying the label of the nearest training example (`math.dist`).
- Why `(135, 4.1)` is misclassified as `apple` (Score: `2 of 3`): weight (105–170 g) is numerically much larger than width (3.8–7.4 cm), so weight dominates Euclidean distance. `135` is closer to `140` (diff 5) than to `120` (diff 15), even though width `4.1` is clearly banana-sized. Real projects scale features to a similar range.

## 2. Unsupervised Learning (`ml_groups.py`)
- No labels are given for `hours = [1, 2, 2, 3, 9, 10, 11, 12]`.
- Repeatedly assigns each number to the nearest centre and updates centres to each group's mean.
- Settles into two groups: `[1, 2, 2, 3]` (centre `2.0`) and `[9, 10, 11, 12]` (centre `10.5`).

## 3. Deep Learning (Teachable Machine — Manual Browser Step)
- Open https://teachablemachine.withgoogle.com/
- Choose **Image Project** and train two classes of objects (e.g. `pen` and `book`, ~30 pictures each; objects only, never faces).
- Test with 10 unseen pictures and record your score below:
  - Score: `____ / 10` (pending manual browser run)
