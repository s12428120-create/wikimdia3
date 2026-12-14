# Real-Time Wikipedia Edit Monitoring and Trend Analysis



### Team Members

- Ahmad Dweikat
- Mohammed Alawneh
- Qusai Al-Amouri

## 1. Project Overview

This project is a real-time big data system for monitoring
and analyzing Wikipedia editing activity.

The system collects live editing events from Wikimedia
EventStreams, sends them to Apache Kafka, processes them
using Spark Structured Streaming, and stores the processed
data in MongoDB Atlas.

A web dashboard displays editing statistics, recent edits,
the most edited pages, activity spike alerts, and
HyperLogLog experiment results.

## 2. Project Objectives

- Monitor Wikipedia editing activity in near real time.
- Analyze human and bot editing activity.
- Identify the most active Wikimedia projects.
- Identify the most frequently edited pages.
- Detect unusual increases in editing activity.
- Estimate the number of unique editors using HyperLogLog.
- Compare approximate and exact distinct counting.

## 3. System Architecture

```mermaid
flowchart TD
    A[Wikimedia EventStreams] --> B[Scala Producer]
    B --> C[Apache Kafka]
    C --> D[Spark Structured Streaming]
    D --> E[Data Cleaning]
    E --> F[Window Aggregation]
    E --> G[MongoDB Atlas]
    F --> H[Spike Detection]
    F --> G
    H --> G
    G --> I[Spark SQL Batch Analysis]
    G --> J[HyperLogLog Analysis]
    J --> G
    G --> K[Express Backend]
    K --> L[React Dashboard]
```

## 4. Technologies Used

| Technology | Purpose |
|---|---|
| Apache Kafka | Message broker |
| Apache Spark 4.2.0 | Data processing |
| Spark Structured Streaming | Streaming processing |
| Spark SQL | Batch analytics |
| Scala 2.13.18 | Data pipeline implementation |
| HyperLogLog++ | Approximate distinct counting |
| MongoDB Atlas | Cloud data storage |
| Node.js | Backend runtime |
| Express.js | REST API |
| React | Frontend dashboard |
| Tailwind CSS | User interface styling |
| Docker | Running infrastructure services |
| Git and GitHub | Version control |

## 5. Data Source

The project uses Wikimedia EventStreams as its live data
source.

Source URL:

https://stream.wikimedia.org/v2/stream/recentchange

The events are received in JSON format.

The main fields used in the project are:

- wiki
- title
- user
- bot
- type
- timestamp

Kafka metadata is also retained, including the topic,
partition, and offset.

A collected dataset is included in the repository as:

`events.jsonl`

## 6. Streaming Processing

Spark Structured Streaming reads messages from the Kafka
topic `wikipedia-edits`.

The streaming pipeline performs:

- JSON parsing.
- Data cleaning and validation.
- Human and bot classification.
- Window-based editing statistics.
- Page activity aggregation.
- Activity spike detection.
- Storage of processed data in MongoDB Atlas.

### Streaming Configuration

| Parameter | Value |
|---|---|
| Kafka topic | wikipedia-edits |
| Window duration | 5 minutes |
| Watermark duration | 10 minutes |
| Output mode | Append |
| Spike history size | 4 windows |
| Spike multiplier | 3 |

The five-minute window provides a balance between fast
activity monitoring and meaningful aggregation.

The ten-minute watermark allows the system to handle
late-arriving events while controlling streaming state.

## 7. Activity Spike Detection

The system detects unusual editing activity by comparing
the number of edits in a completed window with the average
of the previous four recorded windows for the same wiki.

The alert condition is:

```
Current Edits > Previous Average × 3
```

Detected spikes are stored in MongoDB and displayed on
the dashboard.

An activity spike indicates unusual editing activity.
It does not necessarily indicate vandalism.

## 8. HyperLogLog

The project uses Spark's HyperLogLog++ implementation
through the `approx_count_distinct` function.

HyperLogLog is used to estimate the number of unique
editors without storing every distinct editor in an
exact set.

The configured relative standard deviation is 0.05.

The approximate result is compared with the exact
distinct count.

The experiment evaluates:

- Exact unique editor count.
- Approximate unique editor count.
- Estimation error.
- Execution time.
- Memory usage estimates.

The experiment results are stored in MongoDB and
displayed on the analytics dashboard.

## 9. Spark SQL Batch Analysis

Spark SQL is used to analyze the stored Wikipedia edits.

The analytical queries include:

- Top 10 most edited pages.
- Most active Wikimedia projects.
- Human and bot editing percentages.
- Hourly editing activity.

## 10. MongoDB Collections

| Collection | Description |
|---|---|
| edits | Cleaned editing events |
| edit_stats | Window-based editing statistics |
| page_stats | Page editing statistics |
| alerts | Detected editing activity spikes |
| hllresults | HyperLogLog experiment results |

The main database is named `wikipedia_monitor`.

## 11. Dashboard Features

The dashboard provides:

- Total number of edits.
- Human and bot edit counts.
- Number of affected pages.
- Most edited pages.
- Recent editing activity.
- Filtering by wiki and editor type.
- Editing spike alerts.
- HyperLogLog comparison charts.
- Automatic activity refresh approximately every 10 seconds.

## 12. Project Structure

```
wikimdia3/
├── bigdata/
│   ├── src/main/scala/
│   │   ├── producer/
│   │   ├── streaming/
│   │   ├── storage/
│   │   ├── batch/
│   │   ├── analytics/
│   │   └── common/
│   ├── src/main/resources/
│   └── build.sbt
├── backend/
├── frontend/
├── compose.yaml
├── events.jsonl
└── README.md
```

## 13. Prerequisites

Before running the project, install:

- Git
- Java JDK 25
- sbt
- Docker Desktop
- Node.js and npm

A MongoDB Atlas account and a database user with the
required database permissions are also needed.

Make sure your IP address is allowed in the Atlas
Network Access settings.

## 14. Installation and Setup

### Step 1: Clone the Repository

```bash
git clone https://github.com/s12428120-create/wikimdia3.git
cd wikimdia3
```

### Step 2: Start Docker Services

Make sure Docker Desktop is running.

From the project root, run:

```bash
docker compose up -d
```

Check the running containers:

```bash
docker ps
```

### Step 3: Check the Kafka Topic

Kafka runs on `localhost:9092`.

Create the topic if it does not already exist:

```bash
docker exec wikipedia-kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --create --if-not-exists --topic wikipedia-edits --partitions 1 --replication-factor 1
```

### Step 4: Configure MongoDB Atlas

Create a database named `wikipedia_monitor`, or use
an existing authorized database with that name.

For the backend, create a `.env` file inside the
`backend` directory:

```env
PORT=5000
MONGO_URI=mongodb+srv://USERNAME:PASSWORD@CLUSTER.mongodb.net/wikipedia_monitor
```

Replace the placeholders with your own Atlas credentials.

For Scala and Spark, configure the `MONGODB_URI`
environment variable in PowerShell:

```powershell
$env:MONGODB_URI = "mongodb+srv://USERNAME:PASSWORD@CLUSTER.mongodb.net/wikipedia_monitor"
```

Set this variable in each terminal used to run
the Scala applications.

Do not commit real credentials or the `.env` file
to GitHub.

### Step 5: Compile the Scala Project

Open a terminal in the `bigdata` directory:

```bash
cd bigdata
sbt compile
```

### Step 6: Start Spark Structured Streaming

From the `bigdata` directory, run:

```bash
sbt "runMain streaming.WikipediaStreaming"
```

Make sure `MONGODB_URI` is configured in this terminal.

Keep this terminal running.

### Step 7: Start the Wikimedia Collector

Open another terminal in the `bigdata` directory.

Configure `MONGODB_URI` and run:

```bash
sbt "runMain producer.WikimediaCollector"
```

The collector receives live Wikimedia events and
publishes them to Kafka.

Keep this terminal running.

### Step 8: Start the Backend

Open another terminal from the project root:

```bash
cd backend
npm install
npm run dev
```

The backend runs at:

http://localhost:5000

### Step 9: Start the Frontend

Open another terminal from the project root:

```bash
cd frontend
npm install
npm run dev
```

Open the dashboard at:

http://localhost:5173

## 15. Running Spark SQL Analysis

Open a terminal in the `bigdata` directory and configure
the `MONGODB_URI` environment variable.

Run:

```bash
sbt "runMain batch.BatchAnalysis"
```

The analytical query results will appear in the terminal.

## 16. Running HyperLogLog Experiments

From the `bigdata` directory, with `MONGODB_URI`
configured, run:

```bash
sbt "runMain analytics.HllAnalysis 120000"
```

The dataset size can be changed to perform experiments
with different numbers of records, depending on the
available stored data.

The results are stored in MongoDB Atlas and can be
viewed on the analytics dashboard.

## 17. Running on Multiple Devices

The project uses a shared MongoDB Atlas database.

One machine can run Kafka, the Wikimedia Collector,
and Spark Structured Streaming, while other machines
run the backend and frontend.

All authorized dashboards connected to the same
database can display the updated data.

Independent Kafka instances should not write to the
same collections using overlapping Kafka offsets.

For the live demonstration, we use one machine to run
the complete pipeline.

## 18. Challenges and Limitations

During development, we faced several challenges:

- Configuring Kafka and Spark on Windows.
- Connecting Spark to MongoDB Atlas.
- Resolving Java module compatibility issues.
- Handling late-arriving events.
- Integrating the streaming pipeline with the dashboard.
- Avoiding identifier collisions between independent
  Kafka instances.

Current limitations include:

- The live pipeline depends on internet connectivity.
- Final window statistics are delayed by the watermark.
- HyperLogLog produces approximate results.
- Activity spike alerts do not confirm malicious activity.
- The spike detection history is not persisted across
  application restarts.

## 19. Team Contributions

### Ahmad Dweikat

- Spark Structured Streaming integration.
- Data cleaning and window-based aggregation.
- Activity spike detection.
- Spark SQL analytical queries.
- Dashboard and backend integration.
- Filtering and automatic dashboard updates.

### Mohammed Alawneh

- Wikimedia data collection.
- Kafka producer implementation.
- Dataset collection and replay preparation.
- Pipeline integration and testing.

### Qusai Al-Amouri

- HyperLogLog implementation and evaluation.
- MongoDB storage integration.
- MongoDB Atlas configuration.
- HyperLogLog results and analytics visualization.

## 20. References

- Apache Kafka Documentation:
  https://kafka.apache.org/documentation/

- Apache Spark Documentation:
  https://spark.apache.org/docs/latest/

- Wikimedia EventStreams:
  https://stream.wikimedia.org/

- MongoDB Documentation:
  https://www.mongodb.com/docs/

- React Documentation:
  https://react.dev/

## 21. AI Assistance

AI tools, including ChatGPT, were used during development
to assist with understanding technical concepts, debugging,
code development, integration, and documentation.
