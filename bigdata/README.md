# Wikipedia Monitor – Big Data

## Prerequisites

- Java 25
- Docker Desktop with WSL 2 (Windows)
- sbt 2.1.2
- IntelliJ IDEA or VS Code
- Git

## Technology Stack

| Technology | Version |
|---|---|
| Scala | 2.13.18 |
| Apache Spark | 4.2.0 |
| Apache Kafka | 3.9.1 |
| MongoDB | 8.0.38 |
| MongoDB Spark Connector | 11.2.0 |
| sbt | 2.1.2 |

## Setup Instructions

1. Open Docker Desktop.

2. From the project root, start Kafka and MongoDB:

    `docker compose up -d`

3. Verify that both containers are running:

    `docker compose ps`

4. Create the Kafka topic:

    `docker compose exec kafka /opt/kafka/bin/kafka-topics.sh --create --if-not-exists --topic wikipedia-edits --bootstrap-server localhost:9092 --partitions 1 --replication-factor 1`

5. Navigate to the Big Data directory:

    `cd bigdata`

6. Download dependencies:

    `sbt update`

7. Compile the project:

    `sbt compile`


## Connection Details

| Service | Address |
|---|---|
| Kafka | localhost:9092 |
| Kafka Topic | wikipedia-edits |
| MongoDB | mongodb://localhost:27018 |
| Database | wikipedia_monitor |

## Project Structure

| Package | Purpose |
|---|---|
| producer | Wikimedia event ingestion |
| streaming | Spark Structured Streaming |
| analytics | HyperLogLog analysis |
| storage | MongoDB integration |
| batch | Spark SQL analysis |
| common | Shared configuration |

## Shared Configuration

All shared settings are located in:

`src/main/resources/application.conf`

Use `common.AppConfig` to access configuration values.

## Important Notes

- Make sure Docker Desktop is running before starting the services.
- Each team member should work on their own Git branch.
- Each member is responsible for creating and implementing their own Scala files.
- Avoid committing generated files, checkpoints, or build caches.
- Docker databases are local to each team member.
- Git does not track empty directories. Create the required packages when starting development.
- The current environment has been tested locally. Full pipeline integration is not implemented yet.

## Stop Services

From the project root:

`docker compose down`