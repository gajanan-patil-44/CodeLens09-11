# CodeLens: AI-Powered Code Analysis

This is a Next.js application built in Firebase Studio that allows you to analyze and improve your code using generative AI.

## Features

- **Code Analysis:** Paste your code and get an AI-powered review focusing on readability, efficiency, and potential bugs.
- **Code Improvement:** Receive an improved version of your code based on the analysis.
- **Code Explanation:** Get a simple, beginner-friendly explanation of the suggested improvements.
- **Test Case Generation:** Automatically generate unit tests for your code.

## Getting Started Locally

Follow these steps to download and run this project on your local machine.

### 1. Prerequisites

- [Node.js](https://nodejs.org/) (version 18 or later)
- [npm](https://www.npmjs.com/) (comes with Node.js)
- A code editor like [Visual Studio Code](https://code.visualstudio.com/)

### 2. Download the Project

Download the project source code as a ZIP file from Firebase Studio and unzip it to a folder on your laptop.

### 3. Set Up Your API Key

The AI features in this app are powered by the Google Gemini API.

1.  **Get an API Key:** Visit [**Google AI Studio**](https://aistudio.google.com/app/apikey) to create a free API key.
2.  **Create an Environment File:** In the root of your project folder, create a new file named `.env.local`.
3.  **Add Your Key:** Inside the `.env.local` file, add the following line, replacing `YOUR_API_KEY_HERE` with the key you just created:
    ```
    GEMINI_API_KEY=YOUR_API_KEY_HERE
    ```
    This file is private to your machine and should not be shared or committed to version control.

### 4. Install Dependencies

Open the project folder in VS Code and open a new terminal (`View` > `Terminal`). Run the following command to install all the required packages:

```bash
npm install
```

### 5. Run the Application

This project requires two services to be running simultaneously: the Next.js web app and the Genkit AI server. You will need **two separate terminals** for this.

**In your first terminal,** start the Genkit AI server:

```bash
npm run genkit:dev
```

**In your second terminal,** start the Next.js web application:

```bash
npm run dev
```

After both commands have started successfully, you can view your application by opening **http://localhost:9002** in your web browser.
