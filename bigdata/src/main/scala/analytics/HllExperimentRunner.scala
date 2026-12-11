
package analytics

import org.apache.spark.sql.{DataFrame, SparkSession}
import org.apache.spark.sql.functions.{col, countDistinct, approx_count_distinct}
import ExperimentModels._
import MetricsUtils._

object HllExperimentRunner {

  def runOnce(
    spark: SparkSession,
    data: DataFrame,
    size: Int,
    runNumber: Int,
    memoryListener: MemoryListener
  ): RunMetrics = {

    val exactGroup = s"$size-run-$runNumber-Exact"

    val approxGroup = s"$size-run-$runNumber-Approximate"

    val exactMemoryBefore = getUsedHeapMemoryMB()

    spark.sparkContext.setJobGroup(
      exactGroup,
      "Exact Unique Editors"
    )

    val exactStart = System.nanoTime()

    val exactCount = try {
      data.agg(countDistinct("user"))
        .first()
        .getLong(0)
    } finally {
      spark.sparkContext.clearJobGroup()
    }

    val exactEnd = System.nanoTime()

    val exactMemoryAfter = getUsedHeapMemoryMB()

    val exactMemoryDelta =
      exactMemoryAfter - exactMemoryBefore

    val exactTime =
      (exactEnd - exactStart) / 1000000.0

    Thread.sleep(300)

    val exactPeakMemory =
      memoryListener.getPeakMemory(exactGroup)
        .map(_.toDouble / (1024.0 * 1024.0))

    val approximateMemoryBefore = getUsedHeapMemoryMB()

    spark.sparkContext.setJobGroup(
      approxGroup,
      "HyperLogLog Analysis"
    )

    val approxStart = System.nanoTime()

    val approximateCount = try {
      data.agg(approx_count_distinct("user", 0.05))
        .first()
        .getLong(0)
    } finally {
      spark.sparkContext.clearJobGroup()
    }

    val approxEnd = System.nanoTime()

    val approximateMemoryAfter = getUsedHeapMemoryMB()

    val approximateMemoryDelta =
      approximateMemoryAfter - approximateMemoryBefore

    val approximateTime =
      (approxEnd - approxStart) / 1000000.0

    Thread.sleep(300)

    val approximatePeakMemory =
      memoryListener.getPeakMemory(approxGroup)
        .map(_.toDouble / (1024.0 * 1024.0))

    RunMetrics(
      exactCount,
      approximateCount,
      exactTime,
      approximateTime,
      exactMemoryBefore,
      exactMemoryAfter,
      exactMemoryDelta,
      approximateMemoryBefore,
      approximateMemoryAfter,
      approximateMemoryDelta,
      exactPeakMemory,
      approximatePeakMemory
    )
  }

  def runExperiment(
    spark: SparkSession,
    data: DataFrame,
    requestedSize: Int,
    memoryListener: MemoryListener
  ): ExperimentSummary = {

    val datasetSize = data.count()

    val humanEdits =
      data.filter(col("bot") === false).count()

    val botEdits =
      data.filter(col("bot") === true).count()

    runOnce(
      spark,
      data,
      requestedSize,
      0,
      memoryListener
    )

    val runs = (1 to 3).map { runNumber =>

      runOnce(
        spark,
        data,
        requestedSize,
        runNumber,
        memoryListener
      )
    }

    val exactCount = runs.head.exactCount

    val approximateCount = runs.head.approximateCount

    if (runs.exists(r =>
      r.exactCount != exactCount ||
      r.approximateCount != approximateCount
    )) {
      throw new IllegalStateException(
        "Results changed between repeated runs"
      )
    }

    val exactTime =
      median(runs.map(_.exactTime))

    val approximateTime =
      median(runs.map(_.approximateTime))

    val exactMemoryBefore =
      median(runs.map(_.exactMemoryBefore))

    val exactMemoryAfter =
      median(runs.map(_.exactMemoryAfter))

    val exactMemoryDelta =
      median(runs.map(_.exactMemoryDelta))

    val approximateMemoryBefore =
      median(runs.map(_.approximateMemoryBefore))

    val approximateMemoryAfter =
      median(runs.map(_.approximateMemoryAfter))

    val approximateMemoryDelta =
      median(runs.map(_.approximateMemoryDelta))

    val exactPeakMemory =
      medianPeakMemory(runs.map(_.exactPeakMemory))

    val approximatePeakMemory =
      medianPeakMemory(runs.map(_.approximatePeakMemory))

    val error =
      math.abs(exactCount - approximateCount)

    val errorPercentage =
      if (exactCount == 0) 0.0
      else error.toDouble / exactCount * 100

    println(s"\n\n========== EXPERIMENT: $requestedSize ==========")

    println("Warm-up: Completed")
    println("Measured Runs: 3")

    println("\n========== HLL ANALYSIS ==========")

    println(s"Dataset Size: $datasetSize")
    println(s"Human Edits: $humanEdits")
    println(s"Bot Edits: $botEdits")
    println(s"Exact Unique Editors: $exactCount")
    println(s"Approximate Unique Editors: $approximateCount")
    println(s"Estimation Error: $error")
    println(s"Estimation Error Percentage: $errorPercentage%")

    println("\n========== EXECUTION TIME ==========")

    println(s"Exact Execution Time: ${BigDecimal(exactTime).setScale(2, BigDecimal.RoundingMode.HALF_UP)} ms")
    println(s"Approximate Execution Time: ${BigDecimal(approximateTime).setScale(2, BigDecimal.RoundingMode.HALF_UP)} ms")

    println("\n========== JVM HEAP MEMORY ==========")

    println(s"Exact Memory Before: ${BigDecimal(exactMemoryBefore).setScale(2, BigDecimal.RoundingMode.HALF_UP)} MB")
    println(s"Exact Memory After: ${BigDecimal(exactMemoryAfter).setScale(2, BigDecimal.RoundingMode.HALF_UP)} MB")
    println(s"Exact Memory Delta: ${BigDecimal(exactMemoryDelta).setScale(2, BigDecimal.RoundingMode.HALF_UP)} MB")

    println("-----------------------------------")

    println(s"Approximate Memory Before: ${BigDecimal(approximateMemoryBefore).setScale(2, BigDecimal.RoundingMode.HALF_UP)} MB")
    println(s"Approximate Memory After: ${BigDecimal(approximateMemoryAfter).setScale(2, BigDecimal.RoundingMode.HALF_UP)} MB")
    println(s"Approximate Memory Delta: ${BigDecimal(approximateMemoryDelta).setScale(2, BigDecimal.RoundingMode.HALF_UP)} MB")

    println("\n========== SPARK PEAK EXECUTION MEMORY ==========")

    printPeakMemory("Exact Peak Memory", exactPeakMemory)
    printPeakMemory("Approximate Peak Memory", approximatePeakMemory)

    println("===================================")

    ExperimentSummary(
      requestedSize,
      humanEdits,
      botEdits,
      exactCount,
      approximateCount,
      error,
      errorPercentage,
      exactTime,
      approximateTime,
      exactMemoryDelta,
      approximateMemoryDelta,
      exactPeakMemory,
      approximatePeakMemory
    )
  }
}
