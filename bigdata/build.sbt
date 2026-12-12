ThisBuild / scalaVersion := "2.13.18"
ThisBuild / version := "1.0.0"

name := "WikipediaMonitor"

val sparkVersion = "4.2.0"

libraryDependencies ++= Seq(
  "org.apache.spark" %% "spark-core" % sparkVersion,
  "org.apache.spark" %% "spark-sql" % sparkVersion,

  "org.apache.spark" %% "spark-sql-kafka-0-10" % sparkVersion,

  "org.mongodb.spark" %% "mongo-spark-connector" % "11.2.0",

  "com.typesafe" % "config" % "1.4.3"
)

Compile / run / fork := true

Compile / run / javaOptions +=
  "--add-exports=jdk.naming.dns/com.sun.jndi.dns=java.naming"