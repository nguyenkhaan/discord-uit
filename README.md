# UIT DISCORD

## Technology Badges

![Java 17](https://img.shields.io/badge/Java-17-ED8B00?logo=openjdk&logoColor=white)
![Spring Boot](<https://img.shields.io/badge/Spring%20Boot-4.1.1-6DB33F?logo=springboot&logoColor=white>)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)
![Kafka](<https://img.shields.io/badge/Apache%20Kafka-4.3.1-231F20?logo=apachekafka&logoColor=white>)

## Overview

UIT Server Discord is a collaboration platform for UIT students and external users.
Users can join private servers for group chat, video calls, and screen sharing.
The platform also provides moderated document sharing, forums, reports, notifications, and an admin dashboard.
It uses a Spring Boot API, React frontend, PostgreSQL, Kafka, and JWT authentication.

## How to Set Up the Backend

From the repository root, start the required services:

```bash
docker compose up -d kafka kafka-init mailpit minio
```

Copy the team-provided `application.properties` file to:

```text
app/backend/src/main/resources/application.properties
```

Run the backend in Terminal 1

```bash
cd app/backend
./gradlew bootRun
```

The API runs at `http://localhost:4000/api`

## How to Setup the Service Application

### Realtime Gateway 

Copy envinroment variables into .env 

Run the realtime gateway in Terminal 2

```Shell
bun install # Install dependencies 
bun dev 
```

The Realtime Gateway runs at `http://localhost:4001`

### Classfication AI 

Copy envinroment variables into .env

Run it in Terminal 3

```Shell
# Require Python 3.12 
uv sync # Install dependencies 
uv run main.py 
```

The agentic service runs at `http://localhost:5050`

## How to Set Up the Frontend

```bash
cd app/frontend
bun install 
bun dev
```

**Screenshots**

![1796499354121](image/README/1796499354121.png)

<div style="text-align: center; font-weight: bold;">
  <span>Forum</span>
</div>

![1796499369714](image/README/1796499369714.png)

<div style="text-align: center; font-weight: bold;">
  <span>User Profile</span>
</div>


![1796499387101](image/README/1796499387101.png)

<div style="text-align: center; font-weight: bold;">
  <span>Server Discord</span>
</div>



Built with Cloudian 💙 Cloud
