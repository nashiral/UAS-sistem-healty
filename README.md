# Mobile Reporting System

This is a comprehensive Mobile Reporting System implementing a Microservices architecture, a React Native Hybrid Mobile App, and Automated QA Testing.

## Architecture
- **Mobile Frontend**: React Native (Expo) + TypeScript + Zustand.
- **Backend**: Node.js Microservices (API Gateway, Auth Service, Report Service) using Express.js.
- **Database**: MongoDB.
- **Containerization**: Docker Compose.
- **QA Automation**: Robot Framework (Python).

## How to Run the System Locally

### 1. Start the Microservices and Database
Ensure you have Docker and Docker Compose installed.

Run the following command in the root directory:
```bash
docker-compose up --build -d
```
This will start:
- MongoDB database (`localhost:27017`)
- Auth Service (`localhost:3001`)
- Report Service (`localhost:3002`)
- API Gateway (`localhost:3000`)
- Mobile App Web Bundler (`localhost:8080`)

### 2. Run the Mobile App (Expo Go)
If you want to run the app on an Android/iOS emulator or a physical device using Expo Go instead of the dockerized web bundler:

1. Navigate to the `mobile-app` folder.
2. Run `npm install`
3. Run `npx expo start`
4. Scan the QR code with your mobile device or press `a` for Android Emulator.

### 3. Run Automated Tests
To run the automated tests using Robot Framework:

1. Navigate to the `qa` folder.
2. Create a virtual environment and install requirements:
   ```bash
   python -m venv venv
   venv\Scripts\activate
   pip install -r requirements.txt
   ```
3. Run the test script:
   ```bash
   robot tests.robot
   ```
4. View the results in the generated `report.html` and `log.html` files.
