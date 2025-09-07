# Mumble

Mumble is a real-time video and audio chat application powered by WebRTC.

## Features

- Real-time video and audio chat
- Text chat
- Screen sharing
- Participant list

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, Socket.IO Client
- **Backend:** Node.js, Express, Socket.IO

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm
- Docker (optional)

### Installation

1.  Clone the repository:
    ```bash
    git clone https://github.com/your-username/mumble.git
    ```
2.  Install dependencies for the client:
    ```bash
    cd client
    npm install
    ```
3.  Install dependencies for the server:
    ```bash
    cd ../server
    npm install
    ```

### Running the Application

1.  Start the server:
    ```bash
    cd server
    npm start
    ```
2.  Start the client:
    ```bash
    cd ../client
    npm run dev
    ```

### Running with Docker

1.  Build and run the containers:
    ```bash
    docker-compose up --build
    ```
2.  The client will be available at `http://localhost:3000` and the server at `http://localhost:5000`.

## Deployment

The application is containerized using Docker. You can deploy it to any cloud provider that supports Docker containers.
