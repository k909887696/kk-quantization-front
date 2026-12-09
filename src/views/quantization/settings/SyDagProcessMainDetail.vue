<template>
  <div class="app-container pm-detail-page">
    <!-- 页面头部：返回 + 标题 + 刷新 -->
    <div class="pm-detail-header">
      <el-button size="mini" icon="el-icon-back" @click="goBack">返回</el-button>
      <span class="pm-detail-title">DAG执行实例详情</span>
      <span v-if="detailMain.processName" class="pm-detail-sub">{{ detailMain.processName }}</span>
      <span v-if="detailMain.processId" class="pm-detail-sub">{{ detailMain.processId }}</span>
      <div class="pm-detail-header-right">
        <el-button size="mini" icon="el-icon-refresh" :loading="loading" @click="loadDetail">刷新</el-button>
      </div>
    </div>

    <el-tabs v-model="activeTab" type="border-card">
      <el-tab-pane label="DAG执行图" name="graph">
        <div v-if="loaded" class="pm-graph-wrap">
          <dag-designer
            ref="designer"
            :readonly="true"
            :process-id="processId"
            :initial-nodes="nodes"
            :initial-edges="edges"
          />
        </div>
        <div v-else class="pm-detail-loading">
          <i class="el-icon-loading" /> 正在加载执行流程数据...
        </div>
      </el-tab-pane>
      <el-tab-pane label="基本信息" name="basic">
        <div class="pm-detail-info">
          <el-row class="pm-detail-row">
            <el-col :span="8" class="pm-detail-cell">
              <span class="pm-detail-label">执行实例编码</span><span class="pm-detail-value">{{ detailMain.processId }}</span>
            </el-col>
            <el-col :span="8" class="pm-detail-cell">
              <span class="pm-detail-label">执行实例名称</span><span class="pm-detail-value">{{ detailMain.processName }}</span>
            </el-col>
            <el-col :span="8" class="pm-detail-cell">
              <span class="pm-detail-label">DAG主表编号</span><span class="pm-detail-value">{{ detailMain.dagId }}</span>
            </el-col>
          </el-row>
          <el-row class="pm-detail-row">
            <el-col :span="8" class="pm-detail-cell">
              <span class="pm-detail-label">起始执行节点</span><span class="pm-detail-value">{{ detailMain.topNodeCode }}</span>
            </el-col>
            <el-col :span="8" class="pm-detail-cell">
              <span class="pm-detail-label">状态</span>
              <span class="pm-detail-value">
                <el-tag :type="statusTagType(detailMain.status)" size="mini">{{ statusLabel(detailMain.status) }}</el-tag>
              </span>
            </el-col>
            <el-col :span="8" class="pm-detail-cell">
              <span class="pm-detail-label">执行次数</span><span class="pm-detail-value">{{ detailMain.runCount }}</span>
            </el-col>
          </el-row>
          <el-row class="pm-detail-row">
            <el-col :span="8" class="pm-detail-cell">
              <span class="pm-detail-label">执行渠道</span><span class="pm-detail-value">{{ detailMain.channel || '-' }}</span>
            </el-col>
          </el-row>
          <el-row class="pm-detail-row">
            <el-col :span="8" class="pm-detail-cell">
              <span class="pm-detail-label">预执行时间</span><span class="pm-detail-value">{{ formatTime(detailMain.preRunTime) }}</span>
            </el-col>
            <el-col :span="8" class="pm-detail-cell">
              <span class="pm-detail-label">执行时间</span><span class="pm-detail-value">{{ formatTime(detailMain.runTime) }}</span>
            </el-col>
            <el-col :span="8" class="pm-detail-cell">
              <span class="pm-detail-label">完成时间</span><span class="pm-detail-value">{{ formatTime(detailMain.finishTime) }}</span>
            </el-col>
          </el-row>
          <el-row class="pm-detail-row">
            <el-col :span="8" class="pm-detail-cell">
              <span class="pm-detail-label">创建时间</span><span class="pm-detail-value">{{ formatTime(detailMain.createTime) }}</span>
            </el-col>
            <el-col :span="8" class="pm-detail-cell">
              <span class="pm-detail-label">创建人编号</span><span class="pm-detail-value">{{ detailMain.createId }}</span>
            </el-col>
            <el-col :span="8" class="pm-detail-cell">
              <span class="pm-detail-label">创建人名称</span><span class="pm-detail-value">{{ detailMain.createName }}</span>
            </el-col>
          </el-row>
          <el-row class="pm-detail-row">
            <el-col :span="24" class="pm-detail-cell pm-detail-cell--top">
              <span class="pm-detail-label">全局参数</span>
              <pre class="pm-detail-value pm-detail-json">{{ formattedRunParams }}</pre>
            </el-col>
          </el-row>
          <el-row class="pm-detail-row">
            <el-col :span="24" class="pm-detail-cell pm-detail-cell--top">
              <span class="pm-detail-label">异常信息</span><span class="pm-detail-value pm-detail-pre">{{ detailMain.exMessage || '-' }}</span>
            </el-col>
          </el-row>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import { getSyDagProcessMainDetails } from '@/api/quantization/SyDagProcessMainApi'
import { getSyDagProcessFlowPageList } from '@/api/quantization/SyDagProcessFlowApi'
import { getSyDagProcessTaskPageList } from '@/api/quantization/SyDagProcessTaskApi'
import DagDesigner from '@/components/DagDesigner'
import { parseTime } from '@/utils/index.js'

// 状态字典：0待执行 1执行中 2成功 3失败 4已挂起
const STATUS_OPTIONS = [
  { value: '0', label: '待执行', tag: 'info' },
  { value: '1', label: '执行中', tag: '' },
  { value: '2', label: '成功', tag: 'success' },
  { value: '3', label: '失败', tag: 'danger' },
  { value: '4', label: '已挂起', tag: 'warning' }
]

export default {
  name: 'SyDagProcessMainDetail',
  components: { DagDesigner },
  data() {
    return {
      processId: this.$route.query.processId || '',
      activeTab: 'graph',
      loading: false,
      loaded: false,
      detailMain: {},
      nodes: [],
      edges: [],
      firstLoad: true
    }
  },
  computed: {
    // 全局参数直接内联展示：JSON字符串格式化后输出，非JSON内容原样展示
    formattedRunParams() {
      const raw = this.detailMain.runParams
      if (!raw) {
        return '-'
      }
      try {
        return JSON.stringify(JSON.parse(raw), null, 2)
      } catch (e) {
        return raw
      }
    }
  },
  watch: {
    // 同一路由不同实例间跳转时组件会复用，需重新加载
    '$route.query.processId'(val) {
      this.processId = val || ''
      this.loadDetail()
    }
  },
  created() {
    this.loadDetail()
  },
  activated() {
    // 页面被keep-alive缓存，从列表再次进入时刷新数据
    if (!this.firstLoad) {
      this.loadDetail()
    }
    this.firstLoad = false
  },
  methods: {
    // 实例详情 + 实例流程 + 各节点调度任务，组装DAG只读图
    loadDetail() {
      if (!this.processId) {
        this.$message.error('缺少执行实例编码')
        return
      }
      this.loading = true
      this.loaded = false
      this.nodes = []
      this.edges = []

      // 基本信息取详情接口，保证字段完整
      const detailRequest = getSyDagProcessMainDetails({ processId: this.processId }).then(response => {
        this.detailMain = response.data || {}
      }).catch(() => {})

      // 各节点调度任务：节点实际执行渠道以任务为准（实例渠道为空时由执行器类型渠道兜底）
      const taskRequest = getSyDagProcessTaskPageList({ processId: this.processId, pageIndex: 1, pageSize: 9999 }).then(response => {
        const tasks = response.data && response.data.result ? response.data.result : []
        const channelMap = {}
        tasks.forEach(task => {
          if (task.nodeCode && task.channel && !channelMap[task.nodeCode]) {
            channelMap[task.nodeCode] = task.channel
          }
        })
        return channelMap
      }).catch(() => ({}))

      const flowRequest = getSyDagProcessFlowPageList({ processId: this.processId, pageIndex: 1, pageSize: 9999 }).catch(() => ({ data: null }))

      Promise.all([detailRequest, taskRequest, flowRequest]).then(([, channelMap, response]) => {
        const flows = response.data && response.data.result ? response.data.result : []
        // 节点：取实例流程自身的节点与执行状态，由DagDesigner按状态着色
        this.nodes = flows.map(flow => ({
          nodeCode: flow.nodeCode,
          nodeName: flow.nodeName || flow.nodeCode,
          status: flow.status,
          processFlowId: flow.processFlowId,
          channel: channelMap[flow.nodeCode] || this.detailMain.channel,
          subTaskCount: flow.subTaskCount,
          subTaskPreCount: flow.subTaskPreCount,
          subTaskFinishCount: flow.subTaskFinishCount,
          runParam: flow.runParam,
          preRunTime: flow.preRunTime,
          runTime: flow.runTime,
          finishTime: flow.finishTime,
          exMessage: flow.exMessage
        }))
        // 边：按实例流程的下级节点关系组装
        this.edges = flows
          .filter(flow => flow.nextNodeCode)
          .map(flow => ({ source: flow.nodeCode, target: flow.nextNodeCode }))
        this.loaded = true
        this.loading = false
      }).catch(() => {
        this.loaded = true
        this.loading = false
      })
    },
    // 返回列表：优先回退浏览器历史，直接打开详情页时回落到列表路由
    goBack() {
      if (window.history.length > 1) {
        this.$router.back()
      } else {
        this.$router.push({ path: '/quantization/systemsetting/SyDagProcessMainList' })
      }
    },
    statusLabel(status) {
      const item = STATUS_OPTIONS.find(o => o.value === String(status))
      return item ? item.label : status
    },
    statusTagType(status) {
      const item = STATUS_OPTIONS.find(o => o.value === String(status))
      return item ? item.tag : 'info'
    },
    formatTime(time) {
      return time ? parseTime(new Date(time), '{y}-{m}-{d} {h}:{i}:{s}') : '-'
    }
  }
}
</script>

<style>
/* 页面整体：上下两块，头部固定、tabs占满剩余 */
.pm-detail-page {
  display: flex;
  flex-direction: column;
}
.pm-detail-header {
  display: flex;
  align-items: center;
  padding-bottom: 12px;
}
.pm-detail-title {
  margin-left: 12px;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}
.pm-detail-sub {
  margin-left: 10px;
  font-size: 13px;
  color: #909399;
}
.pm-detail-header-right {
  margin-left: auto;
}

/* DAG图画布：撑满一屏，避免图区过矮 */
.pm-graph-wrap {
  display: flex;
  height: calc(100vh - 250px);
  min-height: 520px;
}
.pm-detail-loading {
  padding: 40px;
  text-align: center;
  color: #909399;
}

/* 基本信息：带边框的三列信息表 */
.pm-detail-info {
  margin: 12px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  background: #fff;
  overflow: hidden;
}
.pm-detail-info .pm-detail-row + .pm-detail-row {
  border-top: 1px solid #ebeef5;
}
.pm-detail-info .pm-detail-cell {
  display: flex;
  align-items: center;
  min-height: 44px;
  padding: 8px 14px;
  font-size: 13px;
}
.pm-detail-info .pm-detail-cell + .pm-detail-cell {
  border-left: 1px solid #ebeef5;
}
.pm-detail-info .pm-detail-cell--top {
  align-items: flex-start;
}
.pm-detail-info .pm-detail-label {
  flex: 0 0 120px;
  color: #909399;
}
.pm-detail-info .pm-detail-value {
  flex: 1;
  min-width: 0;
  color: #303133;
  word-break: break-all;
}
.pm-detail-info .pm-detail-pre {
  white-space: pre-wrap;
  line-height: 1.6;
}
/* 全局参数内联JSON：等宽字体、浅灰底、超高滚动 */
.pm-detail-info .pm-detail-json {
  margin: 0;
  padding: 6px 10px;
  max-height: 220px;
  overflow: auto;
  font-family: Consolas, Monaco, "Courier New", monospace;
  font-size: 12px;
  line-height: 1.6;
  white-space: pre-wrap;
  background: #fafafa;
  border: 1px solid #ebeef5;
  border-radius: 4px;
}
</style>
