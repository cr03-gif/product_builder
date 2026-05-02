# Blueprint: Random Number Picker

## Overview

This project is a fun, physics-based random number picker website. Users can define a range of numbers, and the application will create a set of "balls," each representing a number. These balls are then dropped into a simulated environment with obstacles. The order in which the balls reach the finish line determines the randomized sequence of numbers.

## Features

### Core Functionality
- **Custom Number Range:** Users can specify a minimum and maximum number to define the set of numbers to be randomized.
- **Physics-Based Animation:** The application uses the `matter-js` physics engine to simulate the balls falling through a field of obstacles.
- **Dynamic Obstacle Course:** The obstacles (pegs) are dynamically generated, creating a different path for the balls in each simulation.
- **Ordered Results:** A finish line at the bottom of the canvas detects the order in which the balls arrive.
- **Results Display:** The winning numbers are displayed in the order they finish.

### Design & UX
- **Modern & Clean UI:** A visually appealing interface with clear instructions and controls.
- **Responsive Design:** The layout adapts to different screen sizes, making it usable on both desktop and mobile devices.
- **Engaging Animation:** The falling balls provide a visually engaging way to see the randomization process happen.
- **Interactive Elements:** Buttons and input fields have clear and intuitive styling.

### Technology Stack
- **HTML:** The core structure of the web page, including the canvas for the simulation and UI controls.
- **CSS:** Modern CSS for styling, including custom properties for theming and a responsive layout.
- **JavaScript (ES Modules):** The application logic, handling user input, and managing the physics simulation.
- **Matter.js:** A 2D physics engine for JavaScript to power the simulation.

## Current Plan

1.  **Update `index.html`:**
    *   Set up the main structure with a title, input fields for the number range, a "start" button, a canvas for the simulation, and a results area.
    *   Include the `matter-js` library from a CDN.
2.  **Update `style.css`:**
    *   Apply a modern and clean design to the UI elements.
    *   Style the canvas and the overall layout to be responsive and visually engaging.
    *   Use a modern color palette and typography.
3.  **Update `main.js`:**
    *   Implement the core application logic.
    *   Get user input for the number range.
    *   Set up the Matter.js world (engine, renderer, bodies).
    *   Create the balls, obstacles (pegs), and boundaries.
    *   Run the simulation when the user clicks the "start" button.
    *   Detect when balls cross the finish line and record their order.
    *   Display the final, ordered list of numbers.
