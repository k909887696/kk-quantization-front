<template>
  <div class="app-container dag-edit-page">
    <!-- 页头：返回 + 标题 + 保存 -->
    <div class="edit-header">
      <el-button size="mini" icon="el-icon-back" @click="goBack">返回列表</el-button>
      <span class="edit-title">{{ isEdit ? '编辑DAG' : '添加DAG' }}</span>
      <span v-if="temp.dagId" class="edit-sub">{{ temp.dagId }}</span>
      <div class="edit-header-right">
        <el-button size="mini" :disabled="saving" @click="goBack">取消</el-button>
        <el-button size="mini" type="primary" :loading="saving" @click="submit">保存</el-button>
      </div>
    </div>

    <el-tabs v-model="activeTab" type="border-card" class="dag-edit-tabs">
      <el-tab-pane label="基本信息" name="basic">
        <el-form ref="dataForm" :model="temp" class="dag-edit-form">
          <div class="dag-edit-info">
            <div class="dag-edit-row">
              <div class="dag-edit-cell">
                <span class="dag-edit-label">DAG编码</span>
                <div class="dag-edit-value">
                  <el-form-item prop="dagId">
                    <el-input v-model="temp.dagId" readonly disabled placeholder="DAG编码" />
                  </el-form-item>
                </div>
              </div>
              <div class="dag-edit-cell">
                <span class="dag-edit-label">DAG名称</span>
                <div class="dag-edit-value">
                  <el-form-item prop="dagName">
                    <el-input v-model="temp.dagName" placeholder="DAG名称" />
                  </el-form-item>
                </div>
              </div>
            </div>
            <div class="dag-edit-row">
              <div class="dag-edit-cell">
                <span class="dag-edit-label">关联开始DAG节点编号</span>
                <div class="dag-edit-value">
                  <el-form-item prop="nodeCode">
                    <el-select v-model="temp.nodeCode" placeholder="请选择开始节点" style="width: 100%;" filterable @change="onNodeCodeChange">
                      <el-option v-for="node in availableNodes" :key="node.nodeCode" :label="node.nodeName + ' (' + node.nodeCode + ')'" :value="node.nodeCode" />
                    </el-select>
                  </el-form-item>
                </div>
              </div>
              <div class="dag-edit-cell">
                <span class="dag-edit-label">状态</span>
                <div class="dag-edit-value">
                  <el-form-item prop="status">
                    <el-select v-model="temp.status" placeholder="请选择状态" style="width: 100%;">
                      <el-option label="启用" :value="1" />
                      <el-option label="禁用" :value="0" />
                    </el-select>
                  </el-form-item>
                </div>
              </div>
            </div>
            <div class="dag-edit-row">
              <div class="dag-edit-cell">
                <span class="dag-edit-label">预执行时间</span>
                <div class="dag-edit-value">
                  <el-form-item prop="preRunTime">
                    <el-date-picker v-model="temp.preRunTime" type="datetime" format="yyyy-MM-dd HH:mm:ss" value-format="yyyy-MM-dd HH:mm:ss" placeholder="选择时间" style="width: 100%;" />
                  </el-form-item>
                </div>
              </div>
              <div class="dag-edit-cell">
                <span class="dag-edit-label">执行渠道</span>
                <div class="dag-edit-value">
                  <el-form-item prop="channel">
                    <el-input v-model="temp.channel" placeholder="执行渠道，为空时使用默认渠道" />
                  </el-form-item>
                </div>
              </div>
            </div>
            <div class="dag-edit-row">
              <div class="dag-edit-cell">
                <span class="dag-edit-label">执行cron表达式</span>
                <div class="dag-edit-value">
                  <el-form-item prop="runCron">
                    <div class="field-inline">
                      <el-input v-model="temp.runCron" placeholder="执行cron表达式" @change="onCronInput" />
                      <el-button type="primary" class="field-inline-btn" @click="openCronDialog">选择</el-button>
                    </div>
                    <div v-if="cronInfo" class="field-hint field-hint-success">
                      <i class="el-icon-success" /> {{ cronInfo }}
                    </div>
                    <div v-if="cronError" class="field-hint field-hint-error">
                      <i class="el-icon-error" /> {{ cronError }}
                    </div>
                  </el-form-item>
                </div>
              </div>
              <div class="dag-edit-cell">
                <span class="dag-edit-label">执行节点默认参数</span>
                <div class="dag-edit-value">
                  <el-form-item prop="runParams">
                    <div class="field-inline">
                      <el-input v-model="temp.runParams" type="textarea" :rows="2" placeholder="执行节点默认参数" />
                      <el-button type="text" size="mini" icon="el-icon-view" class="field-inline-btn field-inline-btn-text" @click="$refs.jsonViewer.show(temp.runParams, '执行节点默认参数')">
                        查看JSON
                      </el-button>
                    </div>
                  </el-form-item>
                </div>
              </div>
            </div>
            <div class="dag-edit-row">
              <div class="dag-edit-cell dag-edit-cell--top">
                <span class="dag-edit-label">异常信息</span>
                <div class="dag-edit-value">
                  <el-form-item prop="exMessage">
                    <el-input v-model="temp.exMessage" type="textarea" :rows="3" placeholder="异常信息" />
                  </el-form-item>
                </div>
              </div>
            </div>
          </div>
        </el-form>
      </el-tab-pane>
      <el-tab-pane label="DAG设计" name="design">
        <div class="dag-canvas-wrap">
          <DagDesigner
            ref="dagDesigner"
            :dag-id="temp.dagId"
            :initial-nodes="initialNodes"
            :initial-edges="initialEdges"
            :available-nodes="availableNodes"
            @node-created="handleNodeCreated"
          />
        </div>
      </el-tab-pane>
    </el-tabs>

    <!-- Cron表达式选择弹框 -->
    <el-dialog title="选择Cron表达式" :visible.sync="showCronDialog" :close-on-click-modal="false" :append-to-body="true" width="680px" top="50px">
      <vcrontab :expression="cronExpressionTemp" @hide="showCronDialog=false" @fill="crontabFill" />
    </el-dialog>
    <!-- JSON查看器 -->
    <json-viewer ref="jsonViewer" @save="onJsonSave" />
  </div>
</template>

<script>
import { insertSyDagMain, updateSyDagMain, getSyDagMainDetails } from '@/api/quantization/SyDagMainApi'
import { getSyDagNodePageList, insertSyDagNode } from '@/api/quantization/SyDagNodeApi'
import { getSyDagFlowPageList } from '@/api/quantization/SyDagFlowApi'
import DagDesigner from '@/components/DagDesigner'
import JsonViewer from '@/components/JsonViewer'
import vcrontab from 'vcrontab'
import { parseTime } from '@/utils/index.js'
import { validateCron, getNextCronDate } from '@/utils/cron'

export default {
  components: { DagDesigner, JsonViewer, vcrontab },
  data() {
    return {
      activeTab: 'basic',
      saving: false,
      temp: {
        dagId: undefined,
        dagName: undefined,
        nodeCode: undefined,
        runParams: undefined,
        runCron: undefined,
        preRunTime: undefined,
        status: 1,
        createTime: undefined,
        exMessage: undefined
      },
      availableNodes: [],
      initialNodes: [],
      initialEdges: [],
      showCronDialog: false,
      cronExpressionTemp: '',
      cronInfo: '',
      cronError: ''
    }
  },
  computed: {
    // 带dagId参数进入为编辑，否则为添加
    isEdit() {
      return !!this.$route.query.dagId
    }
  },
  watch: {
    activeTab(val) {
      // 切换到DAG设计标签页时，确保DAG设计器已初始化
      if (val === 'design') {
        this.$nextTick(() => {
          if (this.$refs.dagDesigner && !this.$refs.dagDesigner.graph) {
            this.$refs.dagDesigner.initWhenVisible()
          }
        })
      }
    }
  },
  created() {
    const dagId = this.$route.query.dagId
    if (dagId) {
      this.loadDetail(dagId)
      return
    }
    this.loadAvailableNodes()
  },
  methods: {
    // 加载DAG详情，回显基本信息与画布
    loadDetail(dagId) {
      getSyDagMainDetails({ dagId: dagId }).then(response => {
        const detail = response.data || {}
        this.temp = Object.assign({}, detail)
        this.temp.status = Number(this.temp.status)
        this.temp.preRunTime = detail.preRunTime ? parseTime(new Date(detail.preRunTime), '{y}-{m}-{d} {h}:{i}:{s}') : undefined
        this.temp.createTime = detail.createTime ? parseTime(new Date(detail.createTime), '{y}-{m}-{d} {h}:{i}:{s}') : undefined
        // 回显时校验一次cron表达式，给出下次执行时间预览
        this.onCronInput()
        this.loadDagNodesAndFlows(dagId, detail.dagFlowInfo)
      })
    },
    // 保存：更新或新增，成功后关闭标签页（非新标签页打开时回列表页）
    submit() {
      if (!this.temp.dagName) {
        this.$message.error('DAG名称不能为空')
        return
      }
      if (!this.temp.nodeCode) {
        this.$message.error('请选择关联开始DAG节点')
        return
      }
      if (this.cronError) {
        this.$message.error('执行cron表达式格式错误')
        return
      }
      this.saving = true
      this.temp.preRunTime = this.temp.preRunTime ? new Date(this.temp.preRunTime) : undefined
      // 更新时不传 createTime，使用后端保存的数据
      delete this.temp.createTime
      this.fillDagFlowInfo()
      this.buildDagFlowList().then(() => {
        const request = this.isEdit ? updateSyDagMain(this.temp) : insertSyDagMain(this.temp)
        request.then(() => {
          this.$message.success(this.isEdit ? '保存成功' : '添加成功')
          this.closePage()
        }).finally(() => {
          this.saving = false
        })
      }).catch(() => {
        this.saving = false
      })
    },
    // 保存成功后关闭当前标签页，无法关闭时回到列表页
    closePage() {
      if (window.opener) {
        setTimeout(() => window.close(), 300)
        return
      }
      this.goBack()
    },
    goBack() {
      this.$router.push({ path: '/quantization/systemsetting/SyDagMainList' })
    },
    // 填充dagFlowInfo到temp
    fillDagFlowInfo() {
      if (this.$refs.dagDesigner && this.$refs.dagDesigner.graph) {
        const graphData = this.$refs.dagDesigner.getGraphData()
        const { nodes, canvasSize } = graphData
        this.temp.dagFlowInfo = JSON.stringify({
          nodePositions: nodes.map(n => ({ nodeCode: n.nodeCode, x: n.x, y: n.y })),
          canvasSize: canvasSize
        })
      }
    },
    // 组装DAG流程数据到temp
    async buildDagFlowList() {
      if (!this.$refs.dagDesigner || !this.$refs.dagDesigner.graph) return
      const graphData = this.$refs.dagDesigner.getGraphData()
      const { nodes, edges } = graphData

      // 保存新增的节点到节点表
      const nodePromises = nodes.filter(n => !this.availableNodes.find(an => an.nodeCode === n.nodeCode)).map(node => {
        return insertSyDagNode(node)
      })
      await Promise.all(nodePromises)

      // 组装 dagFlowList
      // 收集每个节点的上级和下级
      const nextMap = {} // nodeCode -> nextNodeCode
      const preMap = {} // nodeCode -> preNodeCode

      edges.forEach(edge => {
        nextMap[edge.source] = edge.target
        preMap[edge.target] = edge.source
      })

      // 获取所有节点编码（包括画布中的节点和边中的节点）
      const allNodeCodes = new Set()
      nodes.forEach(node => {
        allNodeCodes.add(node.nodeCode)
      })
      edges.forEach(edge => {
        allNodeCodes.add(edge.source)
        allNodeCodes.add(edge.target)
      })

      // 为所有节点生成记录（包括没有出边的节点）
      const dagFlowList = Array.from(allNodeCodes).map(nodeCode => {
        const node = nodes.find(n => n.nodeCode === nodeCode)
        return {
          dagFlowId: node && node.dagFlowId ? node.dagFlowId : '',
          nodeCode: nodeCode,
          nextNodeCode: nextMap[nodeCode] || '',
          preNodeCode: preMap[nodeCode] || '',
          runParams: node && (node.runParam || node.runParams) ? (node.runParam || node.runParams) : ''
        }
      })

      // 按照 DAG 执行顺序排序（从根节点开始，沿着下级依次向下）
      const sortedList = []
      const visited = new Set()

      // 找到根节点（没有上级的节点）
      const rootNodes = dagFlowList.filter(item => !item.preNodeCode)

      // 从根节点开始，沿着 nextMap 依次向下遍历
      rootNodes.forEach(root => {
        let current = root.nodeCode
        while (current && !visited.has(current)) {
          const node = dagFlowList.find(item => item.nodeCode === current)
          if (node) {
            sortedList.push(node)
            visited.add(current)
            current = nextMap[current]
          } else {
            break
          }
        }
      })

      // 处理孤立节点（不在任何路径中的节点）
      dagFlowList.forEach(item => {
        if (!visited.has(item.nodeCode)) {
          sortedList.push(item)
        }
      })

      this.temp.dagFlowList = sortedList
    },
    // 选择开始节点时自动加载节点默认参数
    onNodeCodeChange(nodeCode) {
      if (!nodeCode) return
      const node = this.availableNodes.find(n => n.nodeCode === nodeCode)
      if (node && node.runParam) {
        this.temp.runParams = node.runParam
      }
    },
    // 加载可用节点列表
    loadAvailableNodes() {
      getSyDagNodePageList({ pageIndex: 1, pageSize: 9999 }).then(response => {
        this.availableNodes = response.data && response.data.result ? response.data.result : []
      })
    },
    // 加载DAG节点和流程数据
    loadDagNodesAndFlows(dagId, dagFlowInfo) {
      if (!dagId) return
      // 加载所有可用节点
      getSyDagNodePageList({ pageIndex: 1, pageSize: 9999 }).then(response => {
        this.availableNodes = response.data && response.data.result ? response.data.result : []

        // 加载该DAG的流程数据
        getSyDagFlowPageList({ dagId: dagId, pageIndex: 1, pageSize: 9999 }).then(response => {
          const flows = response.data && response.data.result ? response.data.result : []

          // 构建节点和边数据
          const nodeCodes = new Set()
          flows.forEach(flow => {
            if (flow.nodeCode) nodeCodes.add(flow.nodeCode)
            if (flow.nextNodeCode) nodeCodes.add(flow.nextNodeCode)
          })

          // 从可用节点中匹配，并合并dagflow数据
          const nodes = this.availableNodes.filter(n => nodeCodes.has(n.nodeCode)).map(n => {
            // 查找该节点在当前DAG流程中的数据
            const flow = flows.find(f => f.nodeCode === n.nodeCode)
            // 画布节点统一用runParam：流程已保存的执行参数（runParams）优先，未保存时用节点默认参数
            return {
              ...n,
              dagFlowId: flow && flow.dagFlowId ? flow.dagFlowId : '',
              runParam: flow && flow.runParams ? flow.runParams : (n.runParam || '')
            }
          })

          // 解析 dagFlowInfo，获取节点位置信息
          const nodePositions = {}
          if (dagFlowInfo) {
            try {
              const info = JSON.parse(dagFlowInfo)
              if (info.nodePositions) {
                info.nodePositions.forEach(pos => {
                  nodePositions[pos.nodeCode] = { x: pos.x, y: pos.y }
                })
              }
            } catch (e) {
              console.warn('dagFlowInfo 解析失败:', e)
            }
          }

          // 应用位置信息到节点
          nodes.forEach(node => {
            if (nodePositions[node.nodeCode]) {
              node.x = nodePositions[node.nodeCode].x
              node.y = nodePositions[node.nodeCode].y
            }
          })

          const edges = flows.map(flow => ({
            source: flow.nodeCode,
            target: flow.nextNodeCode,
            ...flow
          }))

          this.initialNodes = nodes
          this.initialEdges = edges
        })
      })
    },
    // 处理节点新建事件
    handleNodeCreated(node) {
      this.availableNodes.push(node)
    },
    openCronDialog() {
      this.cronExpressionTemp = this.temp.runCron || ''
      this.showCronDialog = true
    },
    // Cron表达式选择完成回调
    crontabFill(value) {
      this.temp.runCron = value
      this.showCronDialog = false
      this.onCronInput(value)
    },
    // Cron表达式输入时解析
    onCronInput() {
      const expr = this.temp.runCron
      if (!expr || expr.trim() === '') {
        this.cronInfo = ''
        this.cronError = ''
        return
      }
      if (!validateCron(expr)) {
        this.cronInfo = ''
        this.cronError = '表达式格式错误，应为5位: 分 时 日 月 周'
        return
      }
      // 预览同样以表单里的预执行时间为基准，未设置时按当前时间
      const baseTime = this.temp.preRunTime ? new Date(this.temp.preRunTime) : null
      const next = getNextCronDate(expr, baseTime)
      if (next) {
        const nextStr = parseTime(next, '{y}-{m}-{d} {h}:{i}:{s}')
        this.cronInfo = '下次执行时间: ' + nextStr
        this.cronError = ''
      } else {
        this.cronInfo = ''
        this.cronError = '无法计算出下次执行时间'
      }
    },
    // JSON查看器保存回调
    onJsonSave(jsonString) {
      this.temp.runParams = jsonString
      this.$message.success('执行参数已更新')
    }
  }
}
</script>

<style scoped>
/* 页面整体：页头固定、tabs占满剩余高度 */
.dag-edit-page {
  display: flex;
  flex-direction: column;
}
.edit-header {
  display: flex;
  align-items: center;
  padding-bottom: 12px;
}
.edit-title {
  margin-left: 12px;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}
.edit-sub {
  margin-left: 10px;
  font-size: 13px;
  color: #909399;
}
.edit-header-right {
  margin-left: auto;
}
/* 画布区域：撑满一屏，避免图区过矮 */
.dag-canvas-wrap {
  display: flex;
  height: calc(100vh - 250px);
  min-height: 520px;
}
.dag-edit-tabs >>> .el-tabs__content {
  padding: 0;
}
/* 基本信息：带边框的三列信息表（参考执行实例详情页） */
.dag-edit-form {
  margin: 12px;
}
.dag-edit-info {
  border: 1px solid #ebeef5;
  border-radius: 4px;
  background: #fff;
  overflow: hidden;
}
.dag-edit-info .dag-edit-row {
  display: flex;
}
.dag-edit-info .dag-edit-row + .dag-edit-row {
  border-top: 1px solid #ebeef5;
}
.dag-edit-info .dag-edit-cell {
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 0;
  min-height: 44px;
  padding: 8px 14px;
  font-size: 13px;
}
.dag-edit-info .dag-edit-cell + .dag-edit-cell {
  border-left: 1px solid #ebeef5;
}
.dag-edit-info .dag-edit-cell--top {
  align-items: flex-start;
}
.dag-edit-info .dag-edit-label {
  flex: 0 0 140px;
  color: #909399;
  white-space: nowrap;
}
.dag-edit-info .dag-edit-value {
  flex: 1;
  min-width: 0;
}
.dag-edit-info .el-form-item {
  margin-bottom: 0;
}
/* 输入框 + 按钮同行，避免按钮被挤到下一行 */
.field-inline {
  display: flex;
  align-items: flex-start;
}
.field-inline > .el-input,
.field-inline > .el-textarea {
  flex: 1;
  min-width: 0;
}
.field-inline-btn {
  flex: 0 0 auto;
  margin-left: 8px;
}
.field-inline-btn-text {
  height: 28px;
  padding: 0;
  line-height: 28px;
  color: #409eff;
}
/* 字段下方提示信息 */
.field-hint {
  margin-top: 6px;
  font-size: 12px;
  line-height: 18px;
}
.field-hint-success {
  color: #67c23a;
}
.field-hint-error {
  color: #f56c6c;
}
</style>
