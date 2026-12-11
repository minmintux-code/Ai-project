# Dataset: study hours of 8 students (no labels!)
hours = [1, 2, 2, 3, 9, 10, 11, 12]

# Start with two initial centres
centre1 = 1
centre2 = 2

# Repeat clustering for 4 rounds
for round_num in range(1, 5):
    # Create two empty groups at the start of each round
    group1 = []
    group2 = []

    # Assign each student's study hours to the nearest centre
    for h in hours:
        dist1 = abs(h - centre1)
        dist2 = abs(h - centre2)

        if dist1 <= dist2:
            group1.append(h)
        else:
            group2.append(h)

    # Calculate new centres using the average of each group
    centre1 = sum(group1) / len(group1)
    centre2 = sum(group2) / len(group2)

    print(f"Round {round_num}:")
    print(f"  Group 1: {group1} -> New Centre 1: {centre1:.2f}")
    print(f"  Group 2: {group2} -> New Centre 2: {centre2:.2f}")

# Display the final groups
print("\nFinal Groups:")
print("Group 1:", group1)
print("Group 2:", group2)
