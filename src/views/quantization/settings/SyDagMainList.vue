<template>
  <div class="app-container">
    <div class="filter-container">
      <el-form :inline="true" label-width="110px" label-position="right">
        <el-row>
          <el-form-item label="DAG编码:">
            <el-input v-model="listQuery.dagId" placeholder="DAG编码" style="width: 300px;" class="filter-item" @keyup.enter.native="handleFilter" />
          </el-form-item>
          <el-form-item label="DAG名称:">
            <el-input v-model="listQuery.dagName" placeholder="DAG名称" style="width: 300px;" class="filter-item" @keyup.enter.native="handleFilter" />
          </el-form-item>
          <el-form-item label="节点编号:">
            <el-select v-model="listQuery.nodeCode" placeholder="请选择节点" style="width: 300px;" clearable filterable>
              <el-option v-for="node in availableNodes" :key="node.nodeCode" :label="node.nodeName + ' (' + node.nodeCode + ')'" :value="node.nodeCode" />
            </el-select>
          </el-form-item>
        </el-row>
        <el-row>
          <el-form-item label="状态:">
            <el-select v-model="listQuery.status" placeholder="请选择状态" style="width: 300px;" clearable>
              <el-option label="全部" value="" />
              <el-option label="启用" :value="1" />
              <el-option label="禁用" :value="0" />
            </el-select>
          </el-form-item>
          <el-form-item label="预执行时间:">
            <el-date-picker v-model="listQuery.preRunTimeStart" type="datetime" format="yyyy-MM-dd HH:mm:ss" value-format="yyyy-MM-dd HH:mm:ss" style="width: 180px;" placeholder="选择开始时间" /> -
            <el-date-picker v-model="listQuery.preRunTimeEnd" type="datetime" format="yyyy-MM-dd HH:mm:ss" value-format="yyyy-MM-dd HH:mm:ss" style="width: 180px;" placeholder="选择结束时间" />
          </el-form-item>

          <el-form-item label="创建时间:">
            <el-date-picker v-model="listQuery.createTimeStart" type="datetime" format="yyyy-MM-dd HH:mm:ss" value-format="yyyy-MM-dd HH:mm:ss" style="width: 180px;" placeholder="选择开始时间" /> -
            <el-date-picker v-model="listQuery.createTimeEnd" type="datetime" format="yyyy-MM-dd HH:mm:ss" value-format="yyyy-MM-dd HH:mm:ss" style="width: 180px;" placeholder="选择结束时间" />
          </el-form-item>
        </el-row>
        <el-row>
          <el-form-item label="异常信息:">
            <el-input v-model="listQuery.exMessage" placeholder="异常信息" style="width: 300px;" class="filter-item" @keyup.enter.native="handleFilter" />
          </el-form-item>
        </el-row>
        <el-row justify="center" type="flex">
          <el-button v-waves class="filter-item" type="primary" icon="el-icon-search" @click="getPageList">
            查询
          </el-button>
          <el-button class="filter-item" style="margin-left: 10px;" type="primary" icon="el-icon-document-add" @click="openAddPage">
            添加
          </el-button>
          <el-button v-waves class="filter-item" type="primary" icon="el-icon-download" @click="getPageList">
            导出
          </el-button>
        </el-row>
      </el-form>
    </div>
    <el-table
      :data="list"
      element-loading-text="Loading"
      border
      fit
      highlight-current-row
      style="width: 100%;"
    >
      <template slot="empty">
        {{ empty_tip }}
      </template>
      <el-table-column align="center" label="DAG编码" width="150">
        <template slot-scope="scope">
          {{ scope.row.dagId }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="DAG名称" width="150">
        <template slot-scope="scope">
          {{ scope.row.dagName }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="关联开始DAG节点" width="150">
        <template slot-scope="scope">
          {{ scope.row.nodeName }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="执行节点默认参数" width="150">
        <template slot-scope="scope">
          <el-tooltip v-if="scope.row.runParams" content="点击查看JSON" placement="top">
            <el-button type="text" size="mini" @click="$refs.jsonViewer.show(scope.row.runParams, '执行节点默认参数')">
              查看JSON
            </el-button>
          </el-tooltip>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column align="center" label="执行cron表达式" width="220">
        <template slot-scope="scope">
          <div>{{ scope.row.runCron }}</div>
          <el-button type="text" size="mini" @click="showNextRunTime(scope.row)">下次执行时间</el-button>
        </template>
      </el-table-column>
      <el-table-column align="center" label="预执行时间" width="110">
        <template slot-scope="scope">
          <i class="el-icon-time" />
          <span>{{ parseTime(new Date(scope.row.preRunTime) ,'{y}-{m}-{d} {h}:{i}:{s}') }}</span>
        </template>
      </el-table-column>
      <el-table-column align="center" label="状态" width="100">
        <template slot-scope="scope">
          <el-tag :type="scope.row.status === 1 || scope.row.status === '1' ? 'success' : 'danger'">
            {{ scope.row.status === 1 || scope.row.status === '1' ? '启用' : '禁用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column align="center" label="创建时间" width="110">
        <template slot-scope="scope">
          <i class="el-icon-time" />
          <span>{{ parseTime(new Date(scope.row.createTime) ,'{y}-{m}-{d} {h}:{i}:{s}') }}</span>
        </template>
      </el-table-column>
      <el-table-column align="center" label="异常信息" width="150">
        <template slot-scope="scope">
          <el-tooltip v-if="scope.row.exMessage" placement="top" effect="light" :open-delay="200" popper-class="long-text-tooltip">
            <div class="table-text-ellipsis">{{ scope.row.exMessage }}</div>
            <div slot="content" class="long-text-content">{{ scope.row.exMessage }}</div>
          </el-tooltip>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="280" class-name="small-padding fixed-width" fixed="right">
        <template slot-scope="{row}">
          <el-button type="success" icon="el-icon-refresh-right" size="mini" style="margin-bottom: 6px;" @click="restartData(row)">
            重新执行
          </el-button>
          <el-button type="primary" icon="el-icon-edit" size="mini" style="margin-bottom: 6px;" @click="openEditPage(row)">
            编辑
          </el-button>
          <el-dropdown trigger="click" size="mini" @command="(cmd) => handleCommand(cmd, row)">
            <el-button size="mini" icon="el-icon-more" style="margin-bottom: 6px;">更多</el-button>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item :command="'toggleStatus'">
                <i :class="row.status === 1 || row.status === '1' ? 'el-icon-close' : 'el-icon-check'" />
                {{ row.status === 1 || row.status === '1' ? '禁用' : '启用' }}
              </el-dropdown-item>
              <el-dropdown-item command="deleteData" divided>
                <i class="el-icon-delete" style="color: #f56c6c;" /> 删除
              </el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
        </template>
      </el-table-column>
    </el-table>
    <pagination v-show="total>0" :total="total" :page.sync="listQuery.pageIndex" :limit.sync="listQuery.pageSize" @pagination="getPageList" />

    <!-- 下次执行时间弹框 -->
    <el-dialog title="未来5次执行时间" :visible.sync="showNextRunDialog" :close-on-click-modal="false" :append-to-body="true" width="400px">
      <el-table :data="nextRunTimes" border>
        <el-table-column type="index" label="序号" width="80" align="center" />
        <el-table-column label="执行时间" align="center">
          <template slot-scope="scope">
            {{ parseTime(scope.row, '{y}-{m}-{d} {h}:{i}:{s}') }}
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>
    <!-- JSON查看器 -->
    <json-viewer ref="jsonViewer" />
  </div>
</template>

<script>
import { getSyDagMainPageList, deleteSyDagMainById, updateSyDagMainStatus, restartSyDagMain } from '@/api/quantization/SyDagMainApi'
import { getSyDagNodePageList } from '@/api/quantization/SyDagNodeApi'
import Pagination from '@/components/Pagination'
import JsonViewer from '@/components/JsonViewer'
import { parseTime } from '@/utils/index.js'
import { getNextCronDates } from '@/utils/cron'
import waves from '@/directive/waves'
import config from '@/config'

export default {
  components: { Pagination, JsonViewer },
  directives: { waves },
  filters: {},
  data() {
    return {
      empty_tip: config.table_list_empty_tip,
      list: null,
      total: 0,
      listQuery: {
        dagId: undefined,
        dagName: undefined,
        nodeCode: undefined,
        runParams: undefined,
        runCron: undefined,
        preRunTimeStart: undefined,
        preRunTimeEnd: undefined,
        status: '',
        createTimeStart: undefined,
        createTimeEnd: undefined,
        exMessage: undefined,
        pageIndex: 1,
        pageSize: 10
      },
      availableNodes: [],
      showNextRunDialog: false,
      nextRunTimes: []
    }
  },
  created() {
    this.loadAvailableNodes()
    this.getPageList()
  },
  methods: {
    getPageList() {
      getSyDagMainPageList(this.listQuery).then(response => {
        this.list = response.data === null ? [] : response.data.result
        this.total = response.data === null ? 0 : response.data.totalCount
      })
    },
    handleCommand(command, row) {
      if (command === 'toggleStatus') this.toggleStatus(row)
      else if (command === 'deleteData') this.deleteData(row)
    },
    deleteData(row) {
      this.$confirm('此操作将永久删除该DAG及其关联的流程数据和执行实例，是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        deleteSyDagMainById(row).then(response => {
          this.getPageList()
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消删除!'
        })
      })
    },
    // 编辑：在新标签页打开独立的编辑页面
    openEditPage(row) {
      const routeData = this.$router.resolve({
        path: '/quantization/systemsetting/SyDagMainEdit',
        query: { dagId: row.dagId }
      })
      window.open(routeData.href, '_blank')
    },
    // 添加：在新标签页打开独立的编辑页面（不带dagId）
    openAddPage() {
      const routeData = this.$router.resolve({
        path: '/quantization/systemsetting/SyDagMainEdit'
      })
      window.open(routeData.href, '_blank')
    },
    // 加载可用节点列表
    loadAvailableNodes() {
      getSyDagNodePageList({ pageIndex: 1, pageSize: 9999 }).then(response => {
        this.availableNodes = response.data && response.data.result ? response.data.result : []
      })
    },
    // 显示下次执行时间：以该DAG的预执行时间为基准计算，预执行时间已过期时以当前时间为基准（与后端规则一致）
    showNextRunTime(row) {
      const cronExpr = row && row.runCron
      if (!cronExpr) {
        this.$message.warning('表达式为空')
        return
      }
      const preRunTime = row.preRunTime ? new Date(row.preRunTime) : null
      const baseTime = preRunTime && preRunTime.getTime() > Date.now() ? preRunTime : new Date()
      const dates = getNextCronDates(cronExpr, 5, baseTime)
      if (dates.length > 0) {
        this.nextRunTimes = dates
        this.showNextRunDialog = true
      } else {
        this.$message.warning('无法计算出下次执行时间')
      }
    },
    parseTime: parseTime,
    // 重新执行：状态置启用并清空执行次数，用于失败上限挂起后修复异常的人工恢复
    restartData(row) {
      this.$confirm('确认重新执行该DAG?（状态置启用并清空执行次数）', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        restartSyDagMain({ dagId: row.dagId }).then(() => {
          this.$message.success('重新执行已触发')
          this.getPageList()
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消重新执行'
        })
      })
    },
    // 启用/禁用切换
    toggleStatus(row) {
      const newStatus = (row.status === 1 || row.status === '1') ? '0' : '1'
      const actionText = newStatus === '1' ? '启用' : '禁用'
      this.$confirm(`确认${actionText}该DAG?`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        updateSyDagMainStatus({ dagId: row.dagId, status: newStatus }).then(() => {
          this.$message.success(`${actionText}成功`)
          this.getPageList()
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: `已取消${actionText}`
        })
      })
    }
  }
}
</script>

