print("Welcome to College FAQ Assistant!")
print("Ask your questions. Type bye to exit.")

while True:
    question = input("You: ").lower()

    if question == "bye":
        print("Bot: Goodbye!")
        break

    elif "library" in question:
        print("Bot: Library is open from 8:30 AM to 6:00 PM.")

    elif "bus fee" in question or "bus fees" in question:
        print("Bot: Bus fees are handled by the Transport Department.")

    elif "bus" in question:
        print("Bot: Apply for a bus pass at the transport office.")

    elif "canteen" in question:
        print("Bot: Go straight and turn left. You will find the canteen.")

    elif "office" in question:
        print("Bot: Turn left and go straight.")

    elif "apj" in question:
        print("Bot: Go straight, turn right, and continue straight.")

    elif "admin block" in question:
        print("Bot: You are already in the Admin Block.")

    elif "rkb" in question:
        print("Bot: Go straight and turn left in the middle to reach the block.")

    elif "timing" in question or "college time" in question:
        print("Bot: College timings are 9:20 AM to 5:00 PM.")

    elif "college fee" in question:
        print("Bot: College fees are based on the fee structure.")

    else:
        print("Bot: I don't know. Please contact the college office.")
