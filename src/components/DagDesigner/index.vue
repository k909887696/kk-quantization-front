<template>
  <div class="dag-designer">
    <!-- 顶部工具栏 -->
    <div class="toolbar">
      <el-button-group>
        <el-button size="mini" type="primary" icon="el-icon-s-grid" @click="autoLayout">自动布局</el-button>
        <el-button v-if="!readonly" size="mini" icon="el-icon-delete" @click="clearCanvas">清空画布</el-button>
        <el-button size="mini" icon="el-icon-full-screen" @click="fitView">适应视图</el-button>
        <el-button size="mini" icon="el-icon-zoom-in" @click="zoomIn">放大</el-button>
        <el-button size="mini" icon="el-icon-zoom-out" @click="zoomOut">缩小</el-button>
      </el-button-group>
      <div v-if="readonly" class="status-legend">
        <span v-for="item in flowStatusOptions" :key="item.value" class="legend-item">
          <i class="legend-dot" :style="{ backgroundColor: item.fill, borderColor: item.stroke }" />{{ item.label }}
        </span>
      </div>
      <span class="toolbar-tip">{{ readonly ? '只读查看：点击节点查看执行详情' : '拖拽左侧节点到画布；点击两个节点连线' }}</span>
    </div>
    <div class="content">
      <!-- 左侧节点面板 -->
      <div v-if="!readonly" class="node-panel">
        <div class="panel-header">
          <span>节点列表</span>
          <el-button size="mini" type="primary" plain @click="showAddNodeDialog">+ 新建节点</el-button>
        </div>
        <div class="node-search">
          <el-input v-model="nodeSearchQuery" size="mini" prefix-icon="el-icon-search" placeholder="搜索节点名称" clearable />
        </div>
        <div class="node-list">
          <div
            v-for="node in filteredNodes"
            :key="node.nodeCode"
            class="node-item"
            draggable
            @dragstart="handleDragStart($event, node)"
          >
            <div class="node-name">{{ node.nodeName }}</div>
            <div class="node-code">{{ node.nodeCode }}</div>
          </div>
          <div v-if="filteredNodes.length === 0" class="empty-tip">
            暂无可用节点<br>请点击"新建节点"
          </div>
        </div>
      </div>
      <!-- 画布区域 -->
      <div ref="graphContainer" class="graph-container" @dragover.prevent @drop="handleDrop" />
      <!-- 节点右键下拉菜单 -->
      <div
        v-show="contextMenuVisible && !readonly"
        class="node-context-menu"
        :style="{ left: contextMenuPosition.x + 'px', top: contextMenuPosition.y + 'px' }"
      >
        <div class="context-menu-item" @click="handleMenuEdit">
          <i class="el-icon-edit" /> 编辑
        </div>
        <div class="context-menu-item context-menu-item--danger" @click="handleMenuDelete">
          <i class="el-icon-delete" /> 删除
        </div>
      </div>
    </div>

    <!-- 新建/编辑节点对话框 -->
    <el-dialog :visible.sync="nodeDialogVisible" :title="nodeDialogTitle" width="800px" :close-on-click-modal="false" :append-to-body="true">
      <el-form class="edit-info-form" ref="nodeFormRef" :model="nodeForm" label-width="120px">
        <!-- 新建节点模式：SyDagNode字段 -->
        <template v-if="!isEditMode">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="节点编码" prop="nodeCode">
                <el-input v-model="nodeForm.nodeCode" placeholder="请输入节点编码" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="节点名称" prop="nodeName">
                <el-input v-model="nodeForm.nodeName" placeholder="请输入节点名称" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="执行类ID" prop="beanId">
                <el-input v-model="nodeForm.beanId" placeholder="请输入执行类ID" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="执行方法" prop="methodName">
                <el-input v-model="nodeForm.methodName" placeholder="请输入执行方法名称" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="执行参数" prop="runParam">
                <div class="run-param-wrapper">
                  <el-input v-model="nodeForm.runParam" type="textarea" :rows="6" placeholder="执行参数JSON" />
                  <el-button type="text" size="mini" icon="el-icon-view" @click="openJsonViewer">查看JSON</el-button>
                </div>
              </el-form-item>
            </el-col>
          </el-row>
        </template>
        <!-- 编辑节点模式：DAG流程参数 -->
        <template v-else>
          <!-- 第一行：DAG流程明细ID + DAG主表ID -->
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="DAG流程明细ID" prop="dagFlowId">
                <el-input v-model="nodeForm.dagFlowId" disabled placeholder="DAG流程明细ID" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="DAG主表ID" prop="dagId">
                <el-input v-model="nodeForm.dagId" disabled placeholder="DAG主表ID" />
              </el-form-item>
            </el-col>
          </el-row>
          <!-- 第二行：节点编码 + 节点名称 -->
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="节点编码" prop="nodeCode">
                <el-input v-model="nodeForm.nodeCode" disabled placeholder="节点编码" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="节点名称" prop="nodeName">
                <el-input v-model="nodeForm.nodeName" disabled placeholder="节点名称" />
              </el-form-item>
            </el-col>
          </el-row>
          <!-- 第三行：上级节点 + 下级节点 -->
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="上级节点" prop="preNodeCode">
                <el-input :value="getNodeDisplayName(nodeForm.preNodeCode)" disabled placeholder="无" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="下级节点" prop="nextNodeCode">
                <el-input :value="getNodeDisplayName(nodeForm.nextNodeCode)" disabled placeholder="无" />
              </el-form-item>
            </el-col>
          </el-row>
          <!-- 执行参数 + 分页参数 -->
          <el-row :gutter="20">
            <el-col :span="13">
              <el-form-item label="执行参数" prop="runParam">
                <div class="run-param-wrapper">
                  <el-input v-model="nodeForm.runParam" type="textarea" :rows="8" placeholder="执行参数JSON" />
                  <el-button type="text" size="mini" icon="el-icon-view" @click="openJsonViewer">查看JSON</el-button>
                </div>
              </el-form-item>
            </el-col>
            <el-col :span="11">
              <el-form-item label="分页索引" prop="pageIndex">
                <el-input-number v-model="nodeForm.pageIndex" :min="0" placeholder="请输入分页索引" style="width: 100%;" @change="syncPageParamsToJson" />
              </el-form-item>
              <el-form-item label="分页大小" prop="pageSize">
                <el-input-number v-model="nodeForm.pageSize" :min="1" placeholder="请输入分页大小" style="width: 100%;" @change="syncPageParamsToJson" />
              </el-form-item>
            </el-col>
          </el-row>
        </template>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="nodeDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveNode">确定</el-button>
      </div>
    </el-dialog>
    <!-- 只读模式下的节点执行详情 -->
    <el-dialog :visible.sync="nodeDetailVisible" title="节点执行详情" top="50px" width="1400px" :close-on-click-modal="false" :append-to-body="true">
      <div class="node-detail">
        <!-- 三列布局：每列 4 行，字段横向对齐 -->
        <div class="detail-grid">
          <div class="detail-column">
            <div class="detail-row">
              <span class="detail-label">流程节点编号</span>
              <span class="detail-value">{{ nodeDetail.processFlowId || '-' }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">节点名称</span>
              <span class="detail-value">{{ nodeDetail.nodeName }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">节点编码</span>
              <span class="detail-value">{{ nodeDetail.nodeCode }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">执行渠道</span>
              <span class="detail-value">{{ nodeDetail.channel || '-' }}</span>
            </div>
          </div>
          <div class="detail-column">
            <div class="detail-row">
              <span class="detail-label">子任务总数</span>
              <span class="detail-value">{{ formatCount(nodeDetail.subTaskCount) }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">待执行子任务数</span>
              <span class="detail-value detail-value-pending">{{ formatCount(nodeDetail.subTaskPreCount) }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">已完成子任务数</span>
              <span class="detail-value detail-value-finished">{{ formatCount(nodeDetail.subTaskFinishCount) }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">执行状态</span>
              <span class="detail-value">
                <el-tag :type="statusTagType(nodeDetail.status)" size="mini">{{ statusLabel(nodeDetail.status) }}</el-tag>
              </span>
            </div>
          </div>
          <div class="detail-column">
            <div class="detail-row">
              <span class="detail-label">预执行时间</span>
              <span class="detail-value">{{ formatTime(nodeDetail.preRunTime) }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">执行时间</span>
              <span class="detail-value">{{ formatTime(nodeDetail.runTime) }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">完成时间</span>
              <span class="detail-value detail-value-finished">{{ formatTime(nodeDetail.finishTime) }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">异常信息</span>
              <span class="detail-value detail-pre">{{ nodeDetail.exMessage || '-' }}</span>
            </div>
          </div>
        </div>
        <div class="detail-row">
          <span class="detail-label">执行参数</span>
          <span class="detail-value detail-param">
            <template v-if="nodeDetail.runParam">
              <pre v-if="nodeDetailRunParamInline" class="detail-json">{{ nodeDetailRunParamText }}</pre>
              <el-button class="detail-json-btn" type="text" size="mini" icon="el-icon-view" @click="$refs.jsonViewer.show(nodeDetail.runParam, '执行参数')">
                查看JSON
              </el-button>
            </template>
            <span v-else>-</span>
          </span>
        </div>
        <!-- 子任务列表：展开后按批次展示该节点拆分出的调度任务 -->
        <div v-if="readonly && processId" class="detail-row detail-expand-row" @click="toggleSubTaskList">
          <span class="detail-label">子任务详情</span>
          <span class="detail-value">
            <el-link type="primary" :underline="false">
              {{ subTaskVisible ? '收起子任务列表' : '查看子任务详情（点击展开子任务列表）' }}
            </el-link>
            <i :class="subTaskVisible ? 'el-icon-arrow-up' : 'el-icon-arrow-down'" />
          </span>
          <div v-show="subTaskVisible" class="sub-task-filter" @click.stop>
            <span class="filter-label">执行状态</span>
            <el-select v-model="subTaskStatus" size="mini" clearable placeholder="全部" style="width: 110px;" @change="handleSubTaskStatusChange">
              <el-option v-for="item in subTaskStatusOptions" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
            <span class="filter-total">共 {{ subTaskTotal }} 条</span>
          </div>
        </div>
      </div>
      <div v-if="readonly && processId" v-show="subTaskVisible" v-loading="subTaskLoading" class="sub-task-wrap">
        <el-table :data="subTaskList" size="mini" border height="320" style="width: 100%;" empty-text="暂无子任务">
          <el-table-column label="子任务名称" prop="processTaskName" min-width="130" show-overflow-tooltip />
          <el-table-column label="批次" width="56" align="center">
            <template slot-scope="scope">{{ formatBatch(scope.row) }}</template>
          </el-table-column>
          <el-table-column label="执行节点编号" prop="nodeCode" min-width="100" align="center" show-overflow-tooltip />
          <el-table-column label="状态" width="68" align="center">
            <template slot-scope="scope">
              <el-tag :type="statusTagType(scope.row.status)" size="mini">{{ statusLabel(scope.row.status) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="执行参数" width="80" align="center">
            <template slot-scope="scope">
              <el-button v-if="scope.row.runParam" type="text" size="mini" icon="el-icon-view" @click="$refs.jsonViewer.show(scope.row.runParam, '执行参数')">
                查看JSON
              </el-button>
              <span v-else>-</span>
            </template>
          </el-table-column>
          <el-table-column label="执行渠道" width="76" align="center">
            <template slot-scope="scope">{{ scope.row.channel || '-' }}</template>
          </el-table-column>
          <el-table-column label="预执行时间" min-width="118" align="center">
            <template slot-scope="scope">{{ formatTime(scope.row.preRunTime) }}</template>
          </el-table-column>
          <el-table-column label="执行时间" min-width="118" align="center">
            <template slot-scope="scope">{{ formatTime(scope.row.runTime) }}</template>
          </el-table-column>
          <el-table-column label="执行次数" width="60" align="center">
            <template slot-scope="scope">{{ formatCount(scope.row.runCount) }}</template>
          </el-table-column>
          <el-table-column label="完成时间" min-width="118" align="center">
            <template slot-scope="scope">{{ formatTime(scope.row.finishTime) }}</template>
          </el-table-column>
          <el-table-column label="异常信息" min-width="110" show-overflow-tooltip>
            <template slot-scope="scope">{{ scope.row.exMessage || '-' }}</template>
          </el-table-column>
        </el-table>
        <el-pagination
          class="sub-task-pager"
          background
          small
          layout="total, prev, pager, next, jumper"
          :current-page="subTaskPageIndex"
          :page-size="subTaskPageSize"
          :total="subTaskTotal"
          @current-change="handleSubTaskPageChange"
        />
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button @click="nodeDetailVisible = false">关闭</el-button>
      </div>
    </el-dialog>
    <!-- JSON查看器 -->
    <json-viewer ref="jsonViewer" :readonly="readonly" @save="onJsonSave" />
  </div>
</template>

<script>
import G6 from '@antv/g6'
import JsonViewer from '@/components/JsonViewer'
import { insertSyDagNode } from '@/api/quantization/SyDagNodeApi'
import { getSyDagProcessTaskPageList } from '@/api/quantization/SyDagProcessTaskApi'
import { getSyDagProcessFlowDetails } from '@/api/quantization/SyDagProcessFlowApi'
import { parseTime } from '@/utils/index.js'

// 实例流程状态字典与对应节点配色（0:待执行 1:执行中 2:成功 3:失败）
const FLOW_STATUS_OPTIONS = [
  { value: '0', label: '待执行', fill: '#f4f4f5', stroke: '#909399', tag: 'info' },
  { value: '1', label: '执行中', fill: '#e6f7ff', stroke: '#1890ff', tag: '' },
  { value: '2', label: '成功', fill: '#f0f9eb', stroke: '#67c23a', tag: 'success' },
  { value: '3', label: '失败', fill: '#fef0f0', stroke: '#f56c6c', tag: 'danger' }
]

// 全部状态字典：在流程状态基础上补充已挂起（子任务与实例均可能挂起）
const ALL_STATUS_OPTIONS = FLOW_STATUS_OPTIONS.concat([
  { value: '4', label: '已挂起', fill: '#fdf6ec', stroke: '#e6a23c', tag: 'warning' }
])

// 节点执行参数格式化后不超过该行数时，直接在详情里展示
const NODE_PARAM_INLINE_MAX_LINES = 10

// 节点高度固定，宽度按文字实际渲染宽度自适应
const NODE_HEIGHT = 50
const NODE_MIN_WIDTH = 140
const NODE_LABEL_FONT_SIZE = 13
// 文字左右留白，避免文字贴边
const NODE_LABEL_PADDING = 28
const NODE_LABEL_FONT_FAMILY = '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif'

// 复用离屏画布测量文字宽度，避免每个节点重复创建画布
let labelMeasureCtx = null
function measureLabelWidth(text) {
  if (!text) return 0
  if (!labelMeasureCtx) {
    labelMeasureCtx = document.createElement('canvas').getContext('2d')
  }
  labelMeasureCtx.font = `${NODE_LABEL_FONT_SIZE}px ${NODE_LABEL_FONT_FAMILY}`
  return labelMeasureCtx.measureText(String(text)).width
}

// 按节点文字计算节点尺寸：文字越长节点越宽，最短保持 NODE_MIN_WIDTH
function resolveNodeSize(label) {
  const textWidth = Math.ceil(measureLabelWidth(label))
  return [Math.max(NODE_MIN_WIDTH, textWidth + NODE_LABEL_PADDING), NODE_HEIGHT]
}

export default {
  name: 'DagDesigner',
  components: { JsonViewer },
  props: {
    dagId: { type: String, default: '' },
    initialNodes: { type: Array, default: () => [] },
    initialEdges: { type: Array, default: () => [] },
    availableNodes: { type: Array, default: () => [] },
    // 只读模式：用于查看详情，隐藏编辑相交互（拖节点、连线、新建/删除）
    readonly: { type: Boolean, default: false },
    // 执行实例编码：只读查看实例时用于按节点查询子任务列表
    processId: { type: String, default: '' }
  },
  data() {
    return {
      graph: null,
      initializing: false,
      nodeDialogVisible: false,
      nodeDialogTitle: '新建节点',
      isEditMode: false,
      editingNodeId: null,
      nodeSearchQuery: '',
      contextMenuVisible: false,
      contextMenuPosition: { x: 0, y: 0 },
      contextMenuNodeModel: null,
      selectedNodeCode: '',
      flowStatusOptions: FLOW_STATUS_OPTIONS,
      nodeDetailVisible: false,
      nodeDetail: {},
      // 节点子任务列表展开状态与数据
      subTaskVisible: false,
      subTaskLoading: false,
      subTaskLoaded: false,
      subTaskList: [],
      // 子任务分页总数（后端按条件过滤后的总条数）
      subTaskTotal: 0,
      // 子任务列表执行状态过滤与分页（每页10条，后端过滤分页）
      subTaskStatus: '',
      subTaskPageIndex: 1,
      subTaskPageSize: 10,
      // 子任务状态筛选字典
      subTaskStatusOptions: ALL_STATUS_OPTIONS,
      nodeForm: {
        dagFlowId: '',
        dagId: '',
        nodeCode: '',
        nodeName: '',
        preNodeCode: '',
        nextNodeCode: '',
        runParam: '',
        pageIndex: 0,
        pageSize: 100
      }
    }
  },
  computed: {
    filteredNodes() {
      if (!this.nodeSearchQuery) {
        return this.availableNodes
      }
      const query = this.nodeSearchQuery.toLowerCase()
      return this.availableNodes.filter(node =>
        node.nodeName && node.nodeName.toLowerCase().includes(query)
      )
    },
    // 节点编码到节点名称的映射缓存
    nodeNameMap() {
      const map = {}
      this.availableNodes.forEach(node => {
        map[node.nodeCode] = node.nodeName
      })
      return map
    },
    // 节点执行参数格式化文本（解析失败时原样展示）
    nodeDetailRunParamText() {
      const raw = this.nodeDetail.runParam
      if (!raw) return ''
      if (typeof raw === 'object') return JSON.stringify(raw, null, 2)
      try {
        return JSON.stringify(JSON.parse(raw), null, 2)
      } catch (e) {
        return String(raw)
      }
    },
    // 格式化后不超过10行时直接展示，超出仍只保留查看JSON按钮
    nodeDetailRunParamInline() {
      const text = this.nodeDetailRunParamText
      return !!text && text.split('\n').length <= NODE_PARAM_INLINE_MAX_LINES
    }
  },
  mounted() {
    this.$nextTick(() => {
      this.initWhenVisible()
    })
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.handleResize)
    if (this.graph) {
      this.graph.destroy()
      this.graph = null
    }
  },
  watch: {
    // 父组件重新加载DAG流程数据后刷新画布：弹框会复用同一个组件实例，
    // 只在首次初始化时渲染会导致再次编辑时始终显示第一次打开的设计图
    initialNodes() {
      this.refreshGraphData()
    },
    initialEdges() {
      this.refreshGraphData()
    }
  },
  methods: {
    // 初始数据变化后刷新画布：图已创建时按最新数据重新渲染，未创建时走可见后初始化流程
    refreshGraphData() {
      if (this._isDestroyed) return
      if (this.graph && !this.graph.get('destroyed')) {
        this.loadInitialData()
        return
      }
      this.initWhenVisible()
    },
    initWhenVisible() {
      if (this.initializing || this.graph) return
      this.initializing = true
      // 轮询检查容器是否可见，可见后再初始化G6
      const check = () => {
        if (this._isDestroyed) return
        const container = this.$refs.graphContainer
        if (!container) {
          setTimeout(check, 100)
          return
        }
        if (container.offsetWidth > 0 && container.offsetHeight > 0) {
          this.initGraph()
        } else {
          setTimeout(check, 100)
        }
      }
      check()
    },
    initGraph() {
      const container = this.$refs.graphContainer
      if (!container) return

      const width = container.clientWidth || 800
      const height = container.clientHeight || 500

      this.graph = new G6.Graph({
        container,
        width,
        height,
        fitView: false,
        fitCenter: true,
        modes: {
          default: this.readonly
            ? ['drag-canvas', 'zoom-canvas']
            : [
              'drag-canvas',
              'zoom-canvas',
              'drag-node',
              { type: 'create-edge', trigger: 'click' }
            ]
        },
        defaultNode: {
          type: 'rect',
          size: [NODE_MIN_WIDTH, NODE_HEIGHT],
          style: {
            fill: '#e6f7ff',
            stroke: '#1890ff',
            lineWidth: 2,
            radius: 6,
            cursor: this.readonly ? 'pointer' : 'move'
          },
          labelCfg: {
            style: {
              fill: '#333',
              fontSize: NODE_LABEL_FONT_SIZE,
              fontWeight: 500
            }
          },
          anchorPoints: [
            [0.5, 0],
            [0.5, 1],
            [0, 0.5],
            [1, 0.5]
          ]
        },
        defaultEdge: {
          type: 'cubic-vertical',
          style: {
            stroke: '#999',
            lineWidth: 2,
            endArrow: {
              path: G6.Arrow.triangle(8, 10, 0),
              fill: '#999'
            }
          }
        },
        nodeStateStyles: {
          selected: {
            stroke: '#ff4d4f',
            lineWidth: 3
          }
        }
      })

      // 窗口大小变化时自适应
      window.addEventListener('resize', this.handleResize)

      // 加载初始数据
      this.loadInitialData()

      // 监听右键菜单 - 节点操作
      this.graph.on('node:contextmenu', (evt) => {
        if (this.readonly) return
        evt.preventDefault()
        const node = evt.item
        const model = node.getModel()
        const { clientX, clientY } = evt.originalEvent || evt
        this.showContextMenu(clientX, clientY, model)
      })

      // 监听右键删除边
      this.graph.on('edge:contextmenu', (evt) => {
        if (this.readonly) return
        evt.preventDefault()
        const edge = evt.item
        this.$confirm('确定删除该连线吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.graph.removeItem(edge)
        }).catch(() => {})
      })

      // 监听画布点击取消选中并关闭右键菜单
      this.graph.on('canvas:click', () => {
        this.graph.getNodes().forEach(node => {
          this.graph.setItemState(node, 'selected', false)
        })
        this.hideContextMenu()
      })

      // 只读模式：点击节点查看执行详情
      if (this.readonly) {
        this.graph.on('node:click', (evt) => {
          this.showNodeDetail(evt.item.getModel())
        })
      }
    },
    handleResize() {
      if (!this.graph || this.graph.get('destroyed')) return
      const container = this.$refs.graphContainer
      if (container) {
        this.graph.changeSize(container.clientWidth, container.clientHeight)
      }
    },
    loadInitialData() {
      if (!this.graph) return

      const nodes = this.initialNodes.map(n => {
        const status = (n.status === null || n.status === undefined) ? '' : String(n.status)
        const statusOption = FLOW_STATUS_OPTIONS.find(item => item.value === status)
        const label = n.nodeName || n.label || n.nodeCode || n.id
        const node = {
          id: n.nodeCode || n.id,
          label: label,
          nodeCode: n.nodeCode || n.id,
          nodeName: n.nodeName || n.label,
          dagFlowId: n.dagFlowId || '',
          beanId: n.beanId || '',
          methodName: n.methodName || '',
          runParam: n.runParam || '',
          status: status,
          // 宽度按节点文字自适应
          size: resolveNodeSize(label),
          x: n.x,
          y: n.y
        }
        // 按实例流程状态着色，无状态时保持默认样式
        if (statusOption) {
          node.style = {
            fill: statusOption.fill,
            stroke: statusOption.stroke,
            lineWidth: 2,
            radius: 6,
            cursor: this.readonly ? 'pointer' : 'move'
          }
        }
        // 只读详情需要的执行实例流程字段
        node.processFlowId = n.processFlowId || ''
        node.channel = n.channel || ''
        node.subTaskCount = n.subTaskCount
        node.subTaskPreCount = n.subTaskPreCount
        node.subTaskFinishCount = n.subTaskFinishCount
        node.preRunTime = n.preRunTime
        node.runTime = n.runTime
        node.finishTime = n.finishTime
        node.exMessage = n.exMessage || ''
        return node
      })

      const edges = this.initialEdges.map(e => ({
        source: e.nodeCode || e.source,
        target: e.nextNodeCode || e.target,
        ...e
      }))

      this.graph.data({ nodes, edges: edges || [] })
      this.graph.render()

      // 如果节点没有位置信息，才进行自动布局
      const hasPosition = nodes.length > 0 && nodes.every(n => n.x !== undefined && n.y !== undefined)
      if (!hasPosition && nodes.length > 0) {
        this.$nextTick(() => {
          this.autoLayout()
        })
      }
    },
    autoLayout() {
      if (!this.graph || this.graph.get('destroyed')) return
      try {
        this.graph.layout({
          type: 'dagre',
          rankdir: 'TB',
          align: 'UL',
          nodesep: 80,
          ranksep: 100,
          controlPoints: true
        })
        this.$nextTick(() => {
          this.graph.fitView(20)
        })
      } catch (e) {
        console.warn('自动布局失败:', e)
      }
    },
    fitView() {
      if (this.graph && !this.graph.get('destroyed')) {
        this.graph.fitView(20)
      }
    },
    zoomIn() {
      if (this.graph && !this.graph.get('destroyed')) {
        const zoom = this.graph.getZoom()
        this.graph.zoomTo(zoom * 1.2)
      }
    },
    zoomOut() {
      if (this.graph && !this.graph.get('destroyed')) {
        const zoom = this.graph.getZoom()
        this.graph.zoomTo(zoom * 0.8)
      }
    },
    clearCanvas() {
      if (!this.graph || this.graph.get('destroyed')) return
      this.$confirm('确定清空画布吗？此操作不可恢复。', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.graph.clear()
      }).catch(() => {})
    },
    // 获取节点显示名称（节点名称(节点编码)）
    getNodeDisplayName(nodeCode) {
      if (!nodeCode) return ''
      const nodeName = this.nodeNameMap[nodeCode]
      if (nodeName) {
        return `${nodeName}（${nodeCode}）`
      }
      return nodeCode
    },
    // 打开JSON查看器
    openJsonViewer() {
      this.$refs.jsonViewer.show(this.nodeForm.runParam, '执行参数')
    },
    // JSON查看器保存回调
    onJsonSave(jsonString) {
      this.nodeForm.runParam = jsonString
      this.$message.success('执行参数已更新')
    },
    // 同步分页参数到JSON
    syncPageParamsToJson() {
      try {
        let params = {}
        if (this.nodeForm.runParam && this.nodeForm.runParam.trim()) {
          try {
            const parsed = JSON.parse(this.nodeForm.runParam)
            if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
              params = parsed
            }
          } catch (e) {
            // runParam 不是有效 JSON 对象，保留原样不处理
            return
          }
        }
        params.pageIndex = this.nodeForm.pageIndex
        params.pageSize = this.nodeForm.pageSize
        this.nodeForm.runParam = JSON.stringify(params, null, 2)
      } catch (e) {
        console.warn('同步分页参数到JSON失败:', e)
      }
    },
    getPreNodeCode(nodeId) {
      if (!this.graph) return ''
      const edges = this.graph.getEdges()
      for (const edge of edges) {
        const model = edge.getModel()
        if (model.target === nodeId) {
          return model.source
        }
      }
      return ''
    },
    // 获取节点的下级节点编码
    getNextNodeCode(nodeId) {
      if (!this.graph) return ''
      const edges = this.graph.getEdges()
      for (const edge of edges) {
        const model = edge.getModel()
        if (model.source === nodeId) {
          return model.target
        }
      }
      return ''
    },
    // 显示节点右键下拉菜单
    showContextMenu(x, y, model) {
      if (this.readonly) return
      this.contextMenuNodeModel = model
      this.contextMenuPosition = { x, y }
      this.contextMenuVisible = true
      // 点击其他地方关闭菜单
      this.$nextTick(() => {
        const closeHandler = (e) => {
          if (!e.target.closest('.node-context-menu')) {
            this.hideContextMenu()
            document.removeEventListener('click', closeHandler)
          }
        }
        setTimeout(() => {
          document.addEventListener('click', closeHandler)
        }, 0)
      })
    },
    // 隐藏右键下拉菜单
    hideContextMenu() {
      this.contextMenuVisible = false
      this.contextMenuNodeModel = null
    },
    // 处理菜单编辑
    handleMenuEdit() {
      if (this.contextMenuNodeModel) {
        this.editNode(this.contextMenuNodeModel)
      }
      this.hideContextMenu()
    },
    // 处理菜单删除
    handleMenuDelete() {
      if (this.contextMenuNodeModel) {
        const node = this.graph.findById(this.contextMenuNodeModel.id)
        if (node) {
          this.$confirm('确定删除该节点及其关联的边吗？', '提示', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }).then(() => {
            this.graph.removeItem(node)
          }).catch(() => {})
        }
      }
      this.hideContextMenu()
    },
    handleDragStart(e, node) {
      e.dataTransfer.setData('node', JSON.stringify(node))
    },
    handleDrop(e) {
      if (this.readonly) return
      e.preventDefault()
      const data = e.dataTransfer.getData('node')
      if (!data) return
      try {
        const node = JSON.parse(data)
        const rect = this.$refs.graphContainer.getBoundingClientRect()
        const x = e.clientX - rect.left
        const y = e.clientY - rect.top

        this.addNodeToGraph({
          id: node.nodeCode,
          label: node.nodeName,
          nodeCode: node.nodeCode,
          nodeName: node.nodeName,
          beanId: node.beanId || '',
          methodName: node.methodName || '',
          runParam: node.runParam || '',
          x,
          y
        })
      } catch (err) {
        console.error('拖拽添加节点失败:', err)
      }
    },
    addNodeToGraph(nodeData) {
      if (!this.graph || this.graph.get('destroyed')) return
      const existNode = this.graph.findById(nodeData.id)
      if (existNode) {
        this.$message.warning('节点已存在于画布中')
        return
      }
      // 宽度按节点文字自适应
      const label = nodeData.label || nodeData.nodeName || nodeData.nodeCode || nodeData.id
      this.graph.addItem('node', { ...nodeData, label, size: resolveNodeSize(label) })
    },
    // 新建/编辑节点对话框
    showAddNodeDialog() {
      this.isEditMode = false
      this.nodeDialogTitle = '新建节点'
      this.selectedNodeCode = ''
      this.nodeForm = {
        dagFlowId: '',
        dagId: this.dagId || '',
        nodeCode: '',
        nodeName: '',
        beanId: '',
        methodName: '',
        preNodeCode: '',
        nextNodeCode: '',
        runParam: '',
        pageIndex: 0,
        pageSize: 100
      }
      this.nodeDialogVisible = true
    },
    // 选择节点后自动填充节点信息
    onSelectNodeForAdd(nodeCode) {
      if (!nodeCode) return
      const node = this.availableNodes.find(n => n.nodeCode === nodeCode)
      if (node) {
        this.nodeForm.nodeCode = node.nodeCode
        this.nodeForm.nodeName = node.nodeName
        this.nodeForm.runParam = node.runParam || ''
      }
    },
    editNode(model) {
      this.isEditMode = true
      this.editingNodeId = model.id
      this.nodeDialogTitle = '编辑节点流程参数'
      // 从 graph 中获取当前节点的上下级关系
      const preNodeCode = this.getPreNodeCode(model.id)
      const nextNodeCode = this.getNextNodeCode(model.id)
      // 从 runParam 中解析 pageIndex 和 pageSize
      let pageIndex = 0
      let pageSize = 100
      try {
        const params = JSON.parse(model.runParam || '{}')
        if (params.pageIndex !== undefined) pageIndex = params.pageIndex
        if (params.pageSize !== undefined) pageSize = params.pageSize
      } catch (e) {
        // JSON 解析失败时使用默认值
      }
      this.nodeForm = {
        dagFlowId: model.dagFlowId || '',
        dagId: this.dagId || '',
        nodeCode: model.nodeCode || model.id,
        nodeName: model.nodeName || model.label || '',
        preNodeCode: preNodeCode || '',
        nextNodeCode: nextNodeCode || '',
        runParam: model.runParam || '',
        pageIndex: pageIndex,
        pageSize: pageSize
      }
      this.nodeDialogVisible = true
    },
    async saveNode() {
      if (!this.nodeForm.nodeCode) {
        this.$message.error('节点编码不能为空')
        return
      }
      if (!this.nodeForm.nodeName) {
        this.$message.error('节点名称不能为空')
        return
      }

      if (this.isEditMode) {
        // 编辑模式：更新画布中的节点
        const node = this.graph.findById(this.editingNodeId)
        if (node) {
          this.graph.updateItem(node, {
            runParam: this.nodeForm.runParam
          })
        }
        this.nodeDialogVisible = false
      } else {
        // 新建模式：调用API创建SyDagNode节点
        const saveData = {
          nodeCode: this.nodeForm.nodeCode,
          nodeName: this.nodeForm.nodeName,
          beanId: this.nodeForm.beanId || '',
          methodName: this.nodeForm.methodName || '',
          runParam: this.nodeForm.runParam || ''
        }
        try {
          await insertSyDagNode(saveData)
          this.$message.success('节点创建成功')
          this.$emit('node-created', { ...saveData })
          this.nodeDialogVisible = false
        } catch (err) {
          this.$message.error('节点创建失败：' + (err.message || err))
        }
      }
    },
    // 只读模式：展示节点执行详情
    showNodeDetail(model) {
      if (!model) return
      this.nodeDetail = {
        nodeCode: model.nodeCode || model.id,
        nodeName: model.nodeName || model.label,
        processFlowId: model.processFlowId,
        status: model.status,
        channel: model.channel,
        subTaskCount: model.subTaskCount,
        subTaskPreCount: model.subTaskPreCount,
        subTaskFinishCount: model.subTaskFinishCount,
        preRunTime: model.preRunTime,
        runTime: model.runTime,
        finishTime: model.finishTime,
        exMessage: model.exMessage,
        runParam: model.runParam
      }
      // 每次打开节点详情重置子任务列表的展开与缓存
      this.subTaskVisible = false
      this.subTaskLoaded = false
      this.subTaskList = []
      this.subTaskTotal = 0
      // 重置执行状态过滤与分页
      this.subTaskStatus = ''
      this.subTaskPageIndex = 1
      // 预先加载首页数据，展开列表时直接展示
      this.loadSubTaskList()
      this.nodeDetailVisible = true
      // 画布上的流程字段是实例详情页加载时的快照，打开详情时按流程节点编号重新查询最新统计与状态
      this.refreshNodeDetail(model)
    },
    // 按流程节点编号查询最新流程节点数据，更新详情弹框内容并回写画布节点，避免再次打开仍展示旧快照
    refreshNodeDetail(model) {
      const processFlowId = model.processFlowId
      if (!processFlowId) return
      getSyDagProcessFlowDetails({ processFlowId: processFlowId }).then(response => {
        const flow = response.data
        // 弹框已切换到其他节点时不覆盖
        if (!flow || this.nodeDetail.processFlowId !== processFlowId) return
        const status = (flow.status === null || flow.status === undefined) ? '' : String(flow.status)
        const detailFields = {
          status: status,
          subTaskCount: flow.subTaskCount,
          subTaskPreCount: flow.subTaskPreCount,
          subTaskFinishCount: flow.subTaskFinishCount,
          preRunTime: flow.preRunTime,
          runTime: flow.runTime,
          finishTime: flow.finishTime,
          exMessage: flow.exMessage || '',
          runParam: flow.runParam
        }
        this.nodeDetail = Object.assign({}, this.nodeDetail, detailFields)
        // 回写画布节点，节点着色随状态同步刷新
        const node = this.graph && !this.graph.get('destroyed') ? this.graph.findById(model.id) : null
        if (node) {
          const statusOption = FLOW_STATUS_OPTIONS.find(item => item.value === status)
          if (statusOption) {
            detailFields.style = Object.assign({}, node.getModel().style, {
              fill: statusOption.fill,
              stroke: statusOption.stroke,
              lineWidth: 2
            })
          }
          this.graph.updateItem(node, detailFields)
        }
      }).catch(() => {})
    },
    // 展开/收起子任务列表，首次展开时加载
    toggleSubTaskList() {
      this.subTaskVisible = !this.subTaskVisible
      if (this.subTaskVisible && !this.subTaskLoaded) {
        this.loadSubTaskList()
      }
    },
    // 切换执行状态后回到第一页并按条件重新查询
    handleSubTaskStatusChange() {
      this.subTaskPageIndex = 1
      this.loadSubTaskList()
    },
    // 切换页码后按新页码查询
    handleSubTaskPageChange(page) {
      this.subTaskPageIndex = page
      this.loadSubTaskList()
    },
    // 分页查询该节点拆分出的子任务（调度任务），执行状态由后端过滤
    loadSubTaskList() {
      const processFlowId = this.nodeDetail.processFlowId
      if (!processFlowId && !this.processId) {
        return
      }
      // 优先按流程节点编号关联；历史数据无流程节点编号时退回执行实例+节点编码
      const params = processFlowId
        ? { processFlowId: processFlowId }
        : { processId: this.processId, nodeCode: this.nodeDetail.nodeCode }
      params.pageIndex = this.subTaskPageIndex
      params.pageSize = this.subTaskPageSize
      if (this.subTaskStatus) {
        params.status = this.subTaskStatus
      }
      this.subTaskLoading = true
      getSyDagProcessTaskPageList(params).then(response => {
        const data = response.data || {}
        // 后端已按批次索引、创建时间升序返回
        this.subTaskList = data.result ? data.result : []
        this.subTaskTotal = data.totalCount || 0
        this.subTaskLoaded = true
      }).catch(() => {
        this.subTaskList = []
        this.subTaskTotal = 0
      }).finally(() => {
        this.subTaskLoading = false
      })
    },
    // 子任务批次展示：索引从0开始，展示为 当前批次/总批次
    formatBatch(task) {
      if (!task || task.batchIndex === null || task.batchIndex === undefined) {
        return '-'
      }
      return (task.batchIndex + 1) + '/' + (task.batchTotal || '-')
    },
    statusLabel(status) {
      const item = ALL_STATUS_OPTIONS.find(o => o.value === String(status))
      return item ? item.label : (status || '-')
    },
    statusTagType(status) {
      const item = ALL_STATUS_OPTIONS.find(o => o.value === String(status))
      return item ? item.tag : 'info'
    },
    // 子任务数量：0需要正常显示，只有空值显示占位符
    formatCount(count) {
      return count === null || count === undefined ? '-' : count
    },
    formatTime(time) {
      return time ? parseTime(new Date(time), '{y}-{m}-{d} {h}:{i}:{s}') : '-'
    },
    // 获取当前DAG数据，供父组件保存
    getGraphData() {
      if (!this.graph || this.graph.get('destroyed')) {
        return { nodes: [], edges: [] }
      }

      const nodes = []
      const edges = []

      this.graph.getNodes().forEach(node => {
        const model = node.getModel()
        nodes.push({
          nodeCode: model.nodeCode || model.id,
          nodeName: model.nodeName || model.label,
          dagFlowId: model.dagFlowId || '',
          beanId: model.beanId || '',
          methodName: model.methodName || '',
          runParam: model.runParam || '',
          x: model.x,
          y: model.y
        })
      })

      this.graph.getEdges().forEach(edge => {
        const model = edge.getModel()
        edges.push({
          source: model.source,
          target: model.target
        })
      })

      const canvasSize = { width: this.graph.get('width'), height: this.graph.get('height') }

      return { nodes, edges, canvasSize }
    }
  }
}
</script>

<style scoped>
.dag-designer {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 400px;
}
.toolbar {
  padding: 10px 15px;
  border-bottom: 1px solid #e8e8e8;
  background: #fafafa;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.toolbar-tip {
  font-size: 12px;
  color: #999;
}
.status-legend {
  display: flex;
  align-items: center;
}
.legend-item {
  margin-right: 12px;
  font-size: 12px;
  color: #606266;
}
.legend-dot {
  display: inline-block;
  width: 12px;
  height: 12px;
  margin-right: 4px;
  vertical-align: middle;
  border: 2px solid;
  border-radius: 3px;
}
.node-detail {
  padding: 0 10px;
}
/* 节点详情：三列布局，每列独立纵向排列字段 */
.node-detail .detail-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  column-gap: 16px;
}
.node-detail .detail-column {
  min-width: 0;
}
.node-detail .detail-row {
  display: flex;
  align-items: flex-start;
  padding: 6px 0;
  border-bottom: 1px dashed #ebeef5;
  font-size: 13px;
}
.node-detail .detail-label {
  width: 100px;
  flex-shrink: 0;
  color: #909399;
}
.node-detail .detail-value {
  flex: 1;
  color: #303133;
  word-break: break-all;
}
/* 待执行子任务数：加粗蓝色突出剩余量；已完成子任务数与完成时间用成功色 */
.node-detail .detail-value-pending {
  color: #409eff;
  font-weight: 600;
}
.node-detail .detail-value-finished {
  color: #67c23a;
}
.node-detail .detail-pre {
  white-space: pre-wrap;
}
.node-detail .detail-param {
  display: flex;
  align-items: flex-start;
}
.node-detail .detail-json {
  flex: 1;
  margin: 0;
  padding: 6px 8px;
  background: #f5f7fa;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  font-size: 12px;
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-all;
  max-height: 220px;
  overflow: auto;
}
.node-detail .detail-json-btn {
  flex-shrink: 0;
  margin-left: 8px;
  padding: 0;
}
/* 节点详情：子任务列表展开入口与列表容器 */
.node-detail .detail-expand-row {
  cursor: pointer;
}
.node-detail .detail-expand-row .detail-value {
  display: flex;
  align-items: center;
  color: #409eff;
}
.node-detail .detail-expand-row .detail-value i {
  margin-left: 4px;
}
.sub-task-wrap {
  margin: 4px 10px 10px;
}
.sub-task-filter {
  display: flex;
  align-items: center;
  align-self: center;
  margin-left: auto;
  font-size: 12px;
  color: #606266;
}
.sub-task-filter .filter-label {
  margin-right: 6px;
}
.sub-task-filter .filter-total {
  margin-left: auto;
}
.sub-task-pager {
  margin-top: 8px;
  text-align: right;
}
.content {
  display: flex;
  flex: 1;
  overflow: hidden;
  height: 100%;
}
.node-panel {
  width: 220px;
  border-right: 1px solid #e8e8e8;
  display: flex;
  flex-direction: column;
  background: #fff;
  overflow: hidden;
  flex-shrink: 0;
}
.panel-header {
  padding: 12px 10px;
  border-bottom: 1px solid #e8e8e8;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: bold;
  font-size: 14px;
}
.node-search {
  padding: 10px;
  border-bottom: 1px solid #e8e8e8;
}
.node-search .el-input__inner {
  border-radius: 4px;
}
.node-list {
  flex: 1;
  overflow-y: auto;
  padding: 10px;
  min-height: 0;
  max-height: calc(100vh - 380px);
}
.node-item {
  padding: 10px;
  margin-bottom: 10px;
  background: #f5f5f5;
  border: 1px solid #e8e8e8;
  border-radius: 6px;
  cursor: grab;
  transition: all 0.2s;
}
.node-item:hover {
  background: #e6f7ff;
  border-color: #1890ff;
  transform: translateY(-2px);
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}
.node-name {
  font-size: 13px;
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
}
.node-code {
  font-size: 11px;
  color: #999;
}
.empty-tip {
  text-align: center;
  padding: 20px;
  color: #999;
  font-size: 12px;
}
.graph-container {
  flex: 1;
  overflow: hidden;
  position: relative;
  background: #f8f9fa;
}
/* 节点右键下拉菜单 */
.node-context-menu {
  position: fixed;
  z-index: 2000;
  min-width: 120px;
  background: #fff;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  padding: 5px 0;
}
.context-menu-item {
  padding: 8px 16px;
  font-size: 14px;
  color: #606266;
  cursor: pointer;
  transition: background-color 0.2s;
  display: flex;
  align-items: center;
  gap: 6px;
}
.context-menu-item:hover {
  background-color: #f5f7fa;
  color: #409eff;
}
.context-menu-item--danger:hover {
  color: #f56c6c;
}
</style>
