# **App Name**: CodeLens

## Core Features:

- Code Editor: A Monaco-powered editor for users to input, type, or paste their code.
- AI Code Review: Utilize the Gemini API to analyze the code for readability and efficiency.
- Code Improvement Suggestions: The tool should identify areas of improvement and suggest optimized code snippets based on Gemini's analysis.
- Code Explanation: Provide detailed explanations of suggested code improvements or confirm that the current code is already well optimized. If user submitted code is already  better then do not suggest other version just say your code is good , because there it loophole if your suggested code only user can give as input then you are suggesting another and this loops continues so to break this loop if code is better then do not want to suggest new code
- Side-by-Side Comparison: Display the user's original code and the AI-suggested code side by side, with syntax highlighting via PrismJS.
- Review Initiation: A 'Review' button that triggers the AI code review process.
- Responsive Layout: Ensure the application is responsive and works well on different screen sizes.

## Style Guidelines:

- Primary color: Soft blue (#A0C4FF) for a calm, professional feel. This will keep with the technical use-case of the app.
- Background color: Light gray (#F0F4F8), offering a clean and unobtrusive backdrop.
- Accent color: Muted teal (#79B4B7) for interactive elements, providing a subtle contrast without being distracting.
- Body and headline font: 'Inter', a sans-serif font for a modern and readable user interface.
- Code font: 'Source Code Pro' for displaying code snippets.
- Use minimalist icons for actions like 'Review,' 'Copy,' and 'Download,' to maintain a clean and focused design.
- Employ a split-screen layout to display the code editor on the left and AI-generated suggestions on the right. The review button should be centered and prominent.