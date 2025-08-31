# BMI Calculator
_By Team **The Clutch Crew**_

---

## 👥 Team Members
- Bhavya
- Chandani Thakur
- Avleen Garg
- Chirag

---

## 🎯 Purpose
The **BMI Calculator** is designed to help users monitor their **Body Mass Index (BMI)**, track trends over time, and receive **personalized health insights**.  
It not only calculates BMI but also visualizes progress, stores history, and integrates with a chatbot for guidance on health, nutrition, and fitness.

---

## ⚙️ Functionality

1. **Splash Screen**
    - A clean, animated launch screen with branding and smooth transition into the app.

2. **Login Page**
    - Validates user credentials with proper error handling.
    - Provides quick navigation to the **Team Page** to learn more about the developers.

3. **Main App (AppPanel)**
    - **BMI Calculator:**
        - Users can input **weight, height, age, and gender**.
        - Automatically calculates BMI, body fat percentage, and category (underweight, normal, overweight, obese).
    - **Record Management:**
        - Stores historical BMI records.
        - Displays only **last 3 months’ data**, skipping entries that are **less than 10 days apart** to ensure meaningful tracking.
    - **Charts (BmiChartPanel):**
        - Visual representation of BMI trends (see section below).
    - **Chatbot:**
        - An AI-powered **BMI Assistant Chatbot** (powered by Google Gemini API).
        - Responds only to **health, fitness, nutrition, BMI, body fat%** related queries.
        - Rejects unrelated topics politely.

4. **Team Page**
    - Highlights team **The Clutch Crew**, showcasing all members and their contribution.

---

## 📊 Charts (BmiChartPanel)
- Displays interactive graphs of BMI trends.
- **Data Policy:**
    - Only records from the **last 3 months** are considered.
    - Entries within **10 days of each other** are skipped (since BMI doesn’t change significantly in such short intervals).
- Ensures the graph is **clean, uncluttered, and focused on meaningful long-term insights**.

---

## 🤖 Chatbot (chatBotFrame)
- Built using the **Gemini API**.
- Acts as a **specialized BMI & Fitness Assistant**.
- Key Rules:
    - Only answers **health, BMI, nutrition, body fat%, gym, and exercise** questions.
    - For off-topic queries: responds with a polite refusal.
    - For gratitude: responds with _“I am Glad that I could help you”_.

---

## 🛠️ Technologies Used
- **Java (Swing, AWT)** – Core application & UI
- **JFreeChart** – Graph plotting & BMI trend visualization
- **Gemini API (Google Generative AI)** – Chatbot integration
- **IntelliJ IDEA** – Development environment
- **Launch4j / JAR Export** – Packaging into runnable executables

---

## 🔄 Flow Diagram
_A simplified architecture of the app._

![BMI App Architecture](Images/BMI_App_Architecture.png)

## 📸 Screenshots

Below are some snapshots of our BMI Calculator application in action:

| App Launch | Login Screen | Team Members Screen |
|------------|--------------|----------------------|
| ![App Launch](Images/App%20Launch.png) | ![Login Screen](Images/Login%20Screen.png) | ![Team Members Screen](Images/Team%20Members%20Screen.png) |

| Calculate & Track Screen | Chatbot Screen with Smart Responses |
|--------------------------|-------------------------------------|
| ![Calculate & Track Screen](Images/Calculate%20and%20Track%20Screen.png) | ![Chatbot Screen](Images/Chatbot%20Screen%20with%20Smart%20Responses.png) |

---

## 🚀 How to Run

We provide **three ways** to run the app:

1. **Executable (.exe)**
    - Simply double-click the `.exe` file.
    - Java is not required to be installed separately (packaged with runtime).

2. **Runnable JAR File**
    - Run via terminal/command prompt:
      ```bash
      java -jar BMICalculator.jar
      ```  

3. **Source Code (for developers)**
    - Import the project into **IntelliJ IDEA** (or any IDE).
    - Run `BMI_Calculator.java` to start the app.

---

## 📜 License
© 2025 – **The Clutch Crew**  
All rights reserved.

---

## 💡 Closing Note
The **BMI Calculator** combines simplicity, accuracy, and interactivity.  
It’s not just a calculator—it’s a **personal health companion** that evolves with you.  

