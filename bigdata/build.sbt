ThisBuild / scalaVersion := "2.13.18"
ThisBuild / version := "1.0.0"

name := "WikipediaMonitor"

val sparkVersion = "4.2.0"

libraryDependencies ++= Seq(

  // Apache Spark
  "org.apache.spark" %% "spark-core" % sparkVersion,
  "org.apache.spark" %% "spark-sql" % sparkVersion,

  // Kafka Integration
  "org.apache.spark" %% "spark-sql-kafka-0-10" % sparkVersion,

  // MongoDB Integration
  "org.mongodb.spark" %% "mongo-spark-connector" % "11.2.0",

  // Configuration
  "com.typesafe" % "config" % "1.4.3"

)

Compile / run / fork := true