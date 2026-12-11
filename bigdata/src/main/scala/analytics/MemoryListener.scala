
package analytics

import org.apache.spark.scheduler._
import scala.collection.mutable

class MemoryListener extends SparkListener {

  private val stageGroups =
    mutable.Map.empty[Int, String]

  private val peakMemory =
    mutable.Map.empty[String, Long]

  override def onJobStart(
    jobStart: SparkListenerJobStart
  ): Unit = synchronized {

    val group = Option(jobStart.properties)
      .flatMap(p => Option(p.getProperty("spark.jobGroup.id")))
      .getOrElse("")

    jobStart.stageIds.foreach { stageId =>
      stageGroups(stageId) = group
    }
  }

  override def onTaskEnd(
    taskEnd: SparkListenerTaskEnd
  ): Unit = synchronized {

    val group = stageGroups.getOrElse(taskEnd.stageId, "")

    if ((group.endsWith("-Exact") || group.endsWith("-Approximate")) &&
      taskEnd.taskMetrics != null &&
      taskEnd.taskInfo != null &&
      taskEnd.taskInfo.successful) {

      val memory =
        taskEnd.taskMetrics.peakExecutionMemory

      peakMemory(group) = math.max(
        peakMemory.getOrElse(group, 0L),
        memory
      )
    }
  }

  def getPeakMemory(group: String): Option[Long] = synchronized {
    peakMemory.get(group)
  }
}
