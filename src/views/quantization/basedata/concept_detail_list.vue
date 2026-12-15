<template>
  <div class="app-container">
    <div class="filter-container">
      <el-form :model="listQuery" label-width="100px" label-position="right">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="概念编号">
              <el-input v-model="listQuery.conceptId" placeholder="概念编号" style="width: 100%;" @keyup.enter.native="getPageList" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="概念名称">
              <el-input v-model="listQuery.conceptName" placeholder="概念名称" style="width: 100%;" @keyup.enter.native="getPageList" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="股票编号">
              <el-input v-model="listQuery.tsCode" placeholder="股票编号" style="width: 100%;" @keyup.enter.native="getPageList" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="股票名称">
              <el-input v-model="listQuery.name" placeholder="股票名称" style="width: 100%;" @keyup.enter.native="getPageList" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="股票代码">
              <el-input v-model="listQuery.symbol" placeholder="股票代码" style="width: 100%;" @keyup.enter.native="getPageList" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="权重">
              <el-input v-model="listQuery.weight" placeholder="权重" style="width: 100%;" @keyup.enter.native="getPageList" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="加入日期">
              <el-date-picker v-model="listQuery.inDateStart" type="date" format="yyyyMMdd" value-format="yyyyMMdd" style="width: calc(50% - 12px);" placeholder="开始日期" />
              <span class="date-sep">-</span>
              <el-date-picker v-model="listQuery.inDateEnd" type="date" format="yyyyMMdd" value-format="yyyyMMdd" style="width: calc(50% - 12px);" placeholder="结束日期" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="剔除日期">
              <el-date-picker v-model="listQuery.outDateStart" type="date" format="yyyyMMdd" value-format="yyyyMMdd" style="width: calc(50% - 12px);" placeholder="开始日期" />
              <span class="date-sep">-</span>
              <el-date-picker v-model="listQuery.outDateEnd" type="date" format="yyyyMMdd" value-format="yyyyMMdd" style="width: calc(50% - 12px);" placeholder="结束日期" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row justify="center" type="flex">
          <el-button v-waves class="filter-item" type="primary" icon="el-icon-search" @click="getPageList">
            查询
          </el-button>
          <el-button class="filter-item" style="margin-left: 10px;" type="primary" icon="el-icon-edit" @click="addDataDialog">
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
      <el-table-column align="center" label="概念编号" width="150">
        <template slot-scope="scope">
          {{ scope.row.conceptId }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="概念名称" width="150">
        <template slot-scope="scope">
          {{ scope.row.conceptName }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="股票编号" width="150">
        <template slot-scope="scope">
          {{ scope.row.tsCode }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="股票名称">
        <template slot-scope="scope">
          {{ scope.row.name }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="加入日期" width="150">
        <template slot-scope="scope">
          {{ scope.row.inDate }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="剔除日期" width="150">
        <template slot-scope="scope">
          {{ scope.row.outDate }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="股票代码" width="150">
        <template slot-scope="scope">
          {{ scope.row.symbol }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="权重" width="120">
        <template slot-scope="scope">
          {{ scope.row.weight }}
        </template>
      </el-table-column>
      <el-table-column label="" align="center" width="200" class-name="small-padding fixed-width" fixed="right">
        <template slot-scope="{row}">
          <el-button type="primary" icon="el-icon-edit" size="mini" @click="editDataDialog(row)">
            编辑
          </el-button>
          <el-button type="danger" icon="el-icon-delete" size="mini" @click="deleteData(row)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <pagination v-show="total>0" :total="total" :page.sync="listQuery.pageIndex" :limit.sync="listQuery.pageSize" @pagination="getPageList" />
    <el-dialog title="概念明细编辑" :visible.sync="dialogFormVisible" :close-on-click-modal="false" top="50px" width="900px">
      <el-form ref="dataForm" class="edit-info-form" :model="temp" label-position="right" label-width="110px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="概念编号" prop="conceptId">
              <el-input v-model="temp.conceptId" placeholder="概念编号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="概念名称" prop="conceptName">
              <el-input v-model="temp.conceptName" placeholder="概念名称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="股票编号" prop="tsCode">
              <el-input v-model="temp.tsCode" placeholder="股票编号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="股票名称" prop="name">
              <el-input v-model="temp.name" placeholder="股票名称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="加入日期" prop="inDate">
              <el-date-picker v-model="temp.inDate" type="date" format="yyyyMMdd" value-format="yyyyMMdd" style="width: 100%;" placeholder="加入日期" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="剔除日期" prop="outDate">
              <el-date-picker v-model="temp.outDate" type="date" format="yyyyMMdd" value-format="yyyyMMdd" style="width: 100%;" placeholder="剔除日期" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="股票代码" prop="symbol">
              <el-input v-model="temp.symbol" placeholder="股票代码" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="权重" prop="weight">
              <el-input v-model="temp.weight" placeholder="权重" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="dialogFormVisible = false">
          取消
        </el-button>
        <el-button type="primary" @click="dialogStatus==='insert'?addData():updateData()">
          确定
        </el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
// import { get_base_data_item_map } from '@/api/quantization/settings'
import { get_concept_detail_page_list, deleteById, insert, update, get_details } from '@/api/quantization/concept_detail_api'
import Pagination from '@/components/Pagination' // secondary package based on el-pagination
import { parseTime, renderHeaderTip } from '@/utils/index.js'
import waves from '@/directive/waves' // waves directive
import config from '@/config'
export default {
  components: { Pagination },
  directives: { waves },
  filters: {

  },
  data() {
    return {
      empty_tip: config.table_list_empty_tip,
      list: null,
      total: 0,
      listQuery: {
        conceptId: undefined,
        conceptName: undefined,
        tsCode: undefined,
        name: undefined,
        inDateStart: undefined,
        inDateEnd: undefined,
        outDateStart: undefined,
        outDateEnd: undefined,
        symbol: undefined,
        weight: undefined,
        pageIndex: 1,
        pageSize: 10
      },
      dialogFormVisible: false,
      temp: {
        conceptId: undefined,
        conceptName: undefined,
        tsCode: undefined,
        name: undefined,
        inDate: undefined,
        outDate: undefined,
        symbol: undefined,
        weight: undefined
      },
      dialogStatus: 'insert'
    }
  },
  created() { // 初始化界面
    this.getPageList()
  },
  methods: {
    getPageList() { // 查询列表分页
      get_concept_detail_page_list(this.listQuery).then(response => {
        this.list = response.data === null ? [] : response.data.result
        this.total = response.data === null ? 0 : response.data.totalCount
      })
    },
    deleteData(row) {
      this.$confirm('此操作将永久删除该记录, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        deleteById(row).then(response => {
          this.dialogFormVisible = false
          this.getPageList()
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消删除!'
        })
      })
    },
    updateData() {
      update(this.temp).then(response => {
        this.dialogFormVisible = false
        this.getPageList()
      })
    },
    addData() {
      insert(this.temp).then(response => {
        this.dialogFormVisible = false
        this.getPageList()
      })
    },
    editDataDialog(row) {
      this.dialogStatus = 'update'
      get_details(row).then(response => {
        this.temp = Object.assign({}, response.data === null ? row : response.data) // copy obj

        this.dialogFormVisible = true
      })
    },
    addDataDialog(row) {
      this.dialogStatus = 'insert'
      this.temp = Object.assign({}, row) // copy obj
      this.dialogFormVisible = true
    },
    parseTime: parseTime,
    renderHeaderTip: renderHeaderTip
  }
}
</script>

<style scoped>
/* 查询条件 label 不换行，宽度不足时由输入框收缩 */
.filter-container .el-form-item__label {
  white-space: nowrap;
}
.date-sep {
  display: inline-block;
  width: 20px;
  text-align: center;
  color: #909399;
}
</style>
