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
          <el-col :span="16">
            <el-form-item label="交易日期">
              <el-date-picker v-model="listQuery.tradeDateStart" type="date" format="yyyyMMdd" value-format="yyyyMMdd" style="width: calc(50% - 12px);" placeholder="开始日期" />
              <span class="date-sep">-</span>
              <el-date-picker v-model="listQuery.tradeDateEnd" type="date" format="yyyyMMdd" value-format="yyyyMMdd" style="width: calc(50% - 12px);" placeholder="结束日期" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="开盘价">
              <el-input v-model="listQuery.open" placeholder="开盘价" style="width: 100%;" @keyup.enter.native="getPageList" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="最高价">
              <el-input v-model="listQuery.high" placeholder="最高价" style="width: 100%;" @keyup.enter.native="getPageList" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="最低价">
              <el-input v-model="listQuery.low" placeholder="最低价" style="width: 100%;" @keyup.enter.native="getPageList" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="收盘价">
              <el-input v-model="listQuery.close" placeholder="收盘价" style="width: 100%;" @keyup.enter.native="getPageList" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="前收盘价">
              <el-input v-model="listQuery.preClose" placeholder="前收盘价" style="width: 100%;" @keyup.enter.native="getPageList" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="涨跌额">
              <el-input v-model="listQuery.change" placeholder="涨跌额" style="width: 100%;" @keyup.enter.native="getPageList" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="涨跌幅">
              <el-input v-model="listQuery.pctChg" placeholder="涨跌幅%" style="width: 100%;" @keyup.enter.native="getPageList" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="成交量">
              <el-input v-model="listQuery.vol" placeholder="成交量" style="width: 100%;" @keyup.enter.native="getPageList" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="成交额">
              <el-input v-model="listQuery.amount" placeholder="成交额" style="width: 100%;" @keyup.enter.native="getPageList" />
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
      <el-table-column align="center" label="交易日期" width="150">
        <template slot-scope="scope">
          {{ scope.row.tradeDate }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="开盘价" width="150">
        <template slot-scope="scope">
          {{ scope.row.open }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="最高价" width="150">
        <template slot-scope="scope">
          {{ scope.row.high }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="最低价" width="150">
        <template slot-scope="scope">
          {{ scope.row.low }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="收盘价" width="150">
        <template slot-scope="scope">
          {{ scope.row.close }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="前收盘价" width="150">
        <template slot-scope="scope">
          {{ scope.row.preClose }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="涨跌额" width="150">
        <template slot-scope="scope">
          {{ scope.row.change }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="涨跌幅%" width="150">
        <template slot-scope="scope">
          {{ scope.row.pctChg }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="成交量" width="150">
        <template slot-scope="scope">
          {{ scope.row.vol }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="成交额" width="150">
        <template slot-scope="scope">
          {{ scope.row.amount }}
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
    <el-dialog title="概念日线行情编辑" :visible.sync="dialogFormVisible" :close-on-click-modal="false" top="50px" width="900px">
      <el-form ref="dataForm" class="edit-info-form" :model="temp" label-position="right" label-width="110px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="概念编号" prop="conceptId">
              <el-input v-model="temp.conceptId" placeholder="概念编号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="交易日期" prop="tradeDate">
              <el-input v-model="temp.tradeDate" placeholder="交易日期" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="开盘价" prop="open">
              <el-input v-model="temp.open" placeholder="开盘价" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="最高价" prop="high">
              <el-input v-model="temp.high" placeholder="最高价" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="最低价" prop="low">
              <el-input v-model="temp.low" placeholder="最低价" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="收盘价" prop="close">
              <el-input v-model="temp.close" placeholder="收盘价" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="前收盘价" prop="preClose">
              <el-input v-model="temp.preClose" placeholder="前收盘价" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="涨跌额" prop="change">
              <el-input v-model="temp.change" placeholder="涨跌额" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="涨跌幅" prop="pctChg">
              <el-input v-model="temp.pctChg" placeholder="涨跌幅%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="成交量" prop="vol">
              <el-input v-model="temp.vol" placeholder="成交量" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="成交额" prop="amount">
              <el-input v-model="temp.amount" placeholder="成交额" />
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
import { get_concept_daily_page_list, deleteById, insert, update, get_details } from '@/api/quantization/concept_daily_api'
import Pagination from '@/components/Pagination' // secondary package based on el-pagination
import { parseTime, renderHeaderTip } from '@/utils/index.js'
import dayjs from 'dayjs'
import waves from '@/directive/waves' // waves directive
import config from '@/config'
export default {
  components: { Pagination },
  directives: { waves },
  filters: {

  },
  data() {
    // 默认查询最近7天交易日期
    const today = dayjs()
    return {
      empty_tip: config.table_list_empty_tip,
      list: null,
      total: 0,
      listQuery: {
        conceptId: undefined,
        tradeDateStart: today.subtract(7, 'day').format('YYYYMMDD'),
        tradeDateEnd: today.format('YYYYMMDD'),
        open: undefined,
        high: undefined,
        low: undefined,
        close: undefined,
        preClose: undefined,
        change: undefined,
        pctChg: undefined,
        vol: undefined,
        amount: undefined,
        pageIndex: 1,
        pageSize: 10
      },
      dialogFormVisible: false,
      temp: {
        conceptId: undefined,
        tradeDate: undefined,
        open: undefined,
        high: undefined,
        low: undefined,
        close: undefined,
        preClose: undefined,
        change: undefined,
        pctChg: undefined,
        vol: undefined,
        amount: undefined
      },
      dialogStatus: 'insert'
    }
  },
  created() { // 初始化界面
    this.getPageList()
  },
  methods: {
    getPageList() { // 查询列表分页
      get_concept_daily_page_list(this.listQuery).then(response => {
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
