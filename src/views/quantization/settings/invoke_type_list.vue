<template>
  <div class="app-container">
    <div class="filter-container">
      <el-form :inline="true" label-width="110px" label-position="right">
        <el-row>
          <el-form-item label="调用类型名称:">
            <el-input v-model="listQuery.name" placeholder="调用类型名称" style="width: 200px;" class="filter-item" @keyup.enter.native="handleFilter" />
          </el-form-item>
          <el-button v-waves class="filter-item" type="primary" icon="el-icon-search" @click="handleFilter">
            查询
          </el-button>
          <el-button class="filter-item" style="margin-left: 10px;" type="primary" icon="el-icon-plus" @click="addDataDialog">
            添加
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
    >
      <template slot="empty">
        {{ empty_tip }}
      </template>
      <el-table-column align="center" label="调度类型编号(注入bean id)" width="230">
        <template slot-scope="scope">
          {{ scope.row.invokeCode }}
        </template>
      </el-table-column>
      <el-table-column label="调度类型名称" width="180">
        <template slot-scope="scope">
          {{ scope.row.name }}
        </template>
      </el-table-column>
      <el-table-column label="调度类型对象" width="230" align="center">
        <template slot-scope="scope">
          <span>{{ scope.row.invokeObject }}</span>
        </template>
      </el-table-column>
      <el-table-column label="调度类型方法" width="140" align="center">
        <template slot-scope="scope">
          {{ scope.row.invokeMethod }}
        </template>
      </el-table-column>
      <el-table-column class-name="status-col" label="调用参数（示例）" align="center">
        <template slot-scope="scope">
          {{ scope.row.invokeParams }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="默认调度渠道" width="120">
        <template slot-scope="scope">
          {{ scope.row.channel || '-' }}
        </template>
      </el-table-column>
      <el-table-column align="center" prop="created_at" label="创建时间" width="180">
        <template slot-scope="scope">
          <i class="el-icon-time" />
          <span>{{ scope.row.createTime ? parseTime(new Date(scope.row.createTime) ,'{y}-{m}-{d} {h}:{i}:{s}') : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="110" class-name="small-padding fixed-width" fixed="right">
        <template slot-scope="{row}">
          <el-button type="primary" icon="el-icon-edit" size="mini" @click="editDataDialog(row)">
            编辑
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <pagination v-show="total>0" :total="total" :page.sync="listQuery.pageIndex" :limit.sync="listQuery.pageSize" @pagination="getList" />
    <el-dialog :title="dialogStatus === 'insert' ? '添加调度类型' : '编辑调度类型'" :visible.sync="dialogFormVisible" :close-on-click-modal="false" top="50px" width="660px">
      <el-form ref="dataForm" class="edit-info-form" :model="temp" :rules="rules" label-position="right" label-width="150px" style="margin-left: 20px; margin-right: 20px;">
        <el-form-item label="调度类型编号" prop="invokeCode">
          <el-input v-model="temp.invokeCode" :disabled="dialogStatus === 'update'" placeholder="注入bean id，创建后不可修改" />
        </el-form-item>
        <el-form-item label="调度类型名称" prop="name">
          <el-input v-model="temp.name" placeholder="调度类型名称" />
        </el-form-item>
        <el-form-item label="调度类型对象" prop="invokeObject">
          <el-input v-model="temp.invokeObject" placeholder="调度类型对象" />
        </el-form-item>
        <el-form-item label="调度类型方法" prop="invokeMethod">
          <el-input v-model="temp.invokeMethod" placeholder="调度类型方法" />
        </el-form-item>
        <el-form-item label="调用参数（示例）" prop="invokeParams">
          <el-input v-model="temp.invokeParams" type="textarea" :rows="3" placeholder="调用参数示例" />
        </el-form-item>
        <el-form-item label="默认调度渠道" prop="channel">
          <el-input v-model="temp.channel" placeholder="生成调度任务未指定渠道时取该值，为空默认0" />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="dialogFormVisible = false">
          取消
        </el-button>
        <el-button type="primary" @click="dialogStatus === 'insert' ? addData() : updateData()">
          确定
        </el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { getInvokeTypePageList, insertInvokeType, updateInvokeType, getInvokeTypeDetails } from '@/api/quantization/InvokeTypeApi'
import { parseTime } from '@/utils/index.js'
import Pagination from '@/components/Pagination' // secondary package based on el-pagination
import waves from '@/directive/waves' // waves directive
import config from '@/config'
export default {
  components: { Pagination },
  directives: { waves },
  data() {
    return {
      empty_tip: config.table_list_empty_tip,
      list: null,
      total: 0,
      listQuery: {
        name: undefined,
        pageIndex: 1,
        pageSize: 10
      },
      listLoading: true,
      dialogFormVisible: false,
      dialogStatus: 'insert',
      temp: {
        invokeCode: undefined,
        name: undefined,
        invokeObject: undefined,
        invokeMethod: undefined,
        invokeParams: undefined,
        channel: undefined
      },
      rules: {
        invokeCode: [{ required: true, message: '请输入调度类型编号(注入bean id)', trigger: 'blur' }],
        name: [{ required: true, message: '请输入调度类型名称', trigger: 'blur' }]
      }
    }
  },
  created() {
    this.getList()
  },
  methods: {
    getList() {
      this.listLoading = true
      getInvokeTypePageList(this.listQuery).then(response => {
        this.list = response.data === null ? [] : response.data.result
        this.total = response.data === null ? 0 : response.data.totalCount
        this.listLoading = false
      })
    },
    // 查询：回到第一页
    handleFilter() {
      this.listQuery.pageIndex = 1
      this.getList()
    },
    resetTemp() {
      this.temp = {
        invokeCode: undefined,
        name: undefined,
        invokeObject: undefined,
        invokeMethod: undefined,
        invokeParams: undefined,
        channel: undefined
      }
    },
    addDataDialog() {
      this.dialogStatus = 'insert'
      this.resetTemp()
      this.dialogFormVisible = true
      this.$nextTick(() => {
        this.$refs.dataForm.clearValidate()
      })
    },
    editDataDialog(row) {
      this.dialogStatus = 'update'
      // 详情接口返回全字段（含 channel），失败时退回列表行数据
      getInvokeTypeDetails({ invokeCode: row.invokeCode }).then(response => {
        this.temp = Object.assign({}, row, response.data || {})
        this.dialogFormVisible = true
        this.$nextTick(() => {
          this.$refs.dataForm.clearValidate()
        })
      }).catch(() => {
        this.temp = Object.assign({}, row)
        this.dialogFormVisible = true
      })
    },
    addData() {
      this.$refs.dataForm.validate(valid => {
        if (!valid) {
          return false
        }
        insertInvokeType(Object.assign({}, this.temp, { createTime: new Date() })).then(() => {
          this.dialogFormVisible = false
          this.$message({ type: 'success', message: '添加成功' })
          this.getList()
        })
      })
    },
    updateData() {
      this.$refs.dataForm.validate(valid => {
        if (!valid) {
          return false
        }
        // 创建时间不参与更新，避免字符串时间反序列化问题
        const formData = Object.assign({}, this.temp)
        delete formData.createTime
        updateInvokeType(formData).then(() => {
          this.dialogFormVisible = false
          this.$message({ type: 'success', message: '修改成功' })
          this.getList()
        })
      })
    },
    parseTime: parseTime
  }
}
</script>
