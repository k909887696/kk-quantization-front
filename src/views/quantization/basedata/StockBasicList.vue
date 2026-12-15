<template>
    <div class="app-container">
        <div class="filter-container">
            <el-form :model="listQuery" label-width="90px" label-position="right">
                <el-row :gutter="20">
                    <el-col :span="8">
                        <el-form-item label="TS代码">
                            <el-input v-model="listQuery.tsCode" placeholder="TS股票代码" style="width: 100%;" @keyup.enter.native="handleFilter" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="8">
                        <el-form-item label="股票代码">
                            <el-input v-model="listQuery.symbol" placeholder="股票代码" style="width: 100%;" @keyup.enter.native="handleFilter" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="8">
                        <el-form-item label="股票名称">
                            <el-input v-model="listQuery.name" placeholder="股票名称" style="width: 100%;" @keyup.enter.native="handleFilter" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row :gutter="20">
                    <el-col :span="8">
                        <el-form-item label="地域">
                            <el-input v-model="listQuery.area" placeholder="地域" style="width: 100%;" @keyup.enter.native="handleFilter" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="8">
                        <el-form-item label="所属行业">
                            <el-input v-model="listQuery.industry" placeholder="所属行业" style="width: 100%;" @keyup.enter.native="handleFilter" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="8">
                        <el-form-item label="股票全称">
                            <el-input v-model="listQuery.fullname" placeholder="股票全称" style="width: 100%;" @keyup.enter.native="handleFilter" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row :gutter="20">
                    <el-col :span="8">
                        <el-form-item label="英文全称">
                            <el-input v-model="listQuery.enname" placeholder="英文全称" style="width: 100%;" @keyup.enter.native="handleFilter" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="8">
                        <el-form-item label="市场类型">
                            <el-select v-model="listQuery.market" placeholder="全部" clearable style="width: 100%;">
                                <el-option v-for="item in marketOptions" :key="item.value" :label="item.label" :value="item.value" />
                            </el-select>
                        </el-form-item>
                    </el-col>
                    <el-col :span="8">
                        <el-form-item label="交易所">
                            <el-select v-model="listQuery.exchange" placeholder="全部" clearable style="width: 100%;">
                                <el-option v-for="item in exchangeOptions" :key="item.value" :label="item.label" :value="item.value" />
                            </el-select>
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row :gutter="20">
                    <el-col :span="8">
                        <el-form-item label="交易货币">
                            <el-input v-model="listQuery.currType" placeholder="交易货币" style="width: 100%;" @keyup.enter.native="handleFilter" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="8">
                        <el-form-item label="上市状态">
                            <el-select v-model="listQuery.listStatus" placeholder="全部" clearable style="width: 100%;">
                                <el-option v-for="item in listStatusOptions" :key="item.value" :label="item.label" :value="item.value" />
                            </el-select>
                        </el-form-item>
                    </el-col>
                    <el-col :span="8">
                        <el-form-item label="沪深港通">
                            <el-select v-model="listQuery.isHs" placeholder="全部" clearable style="width: 100%;">
                                <el-option v-for="item in isHsOptions" :key="item.value" :label="item.label" :value="item.value" />
                            </el-select>
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row :gutter="20">
                    <el-col :span="8">
                        <el-form-item label="上市日期">
                            <el-date-picker v-model="listQuery.listDateStart" type="date" format="yyyyMMdd" value-format="yyyyMMdd" style="width: calc(50% - 12px);" placeholder="开始日期" />
                            <span class="date-sep">-</span>
                            <el-date-picker v-model="listQuery.listDateEnd" type="date" format="yyyyMMdd" value-format="yyyyMMdd" style="width: calc(50% - 12px);" placeholder="结束日期" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="8">
                        <el-form-item label="退市日期">
                            <el-date-picker v-model="listQuery.delistDateStart" type="date" format="yyyyMMdd" value-format="yyyyMMdd" style="width: calc(50% - 12px);" placeholder="开始日期" />
                            <span class="date-sep">-</span>
                            <el-date-picker v-model="listQuery.delistDateEnd" type="date" format="yyyyMMdd" value-format="yyyyMMdd" style="width: calc(50% - 12px);" placeholder="结束日期" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="8">
                        <el-form-item label="拼音缩写">
                            <el-input v-model="listQuery.cnspell" placeholder="拼音缩写" style="width: 100%;" @keyup.enter.native="handleFilter" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row justify="center" type="flex">
                    <el-button v-waves class="filter-item" type="primary" icon="el-icon-search" @click="getPageList">
                        查询
                    </el-button>
                    <el-button class="filter-item" style="margin-left: 10px;" type="primary" icon="el-icon-document-add" @click="addDataDialog">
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
                    <el-table-column align="center" label="ts股票代码" width="150">
                        <template slot-scope="scope">
                            {{ scope.row.tsCode }}
                        </template>
                    </el-table-column>
                    <el-table-column align="center" label="股票代码" width="150">
                        <template slot-scope="scope">
                            {{ scope.row.symbol }}
                        </template>
                    </el-table-column>
                    <el-table-column align="center" label="股票名称" width="150">
                        <template slot-scope="scope">
                            {{ scope.row.name }}
                        </template>
                    </el-table-column>
                    <el-table-column align="center" label="地域" width="150">
                        <template slot-scope="scope">
                            {{ scope.row.area }}
                        </template>
                    </el-table-column>
                    <el-table-column align="center" label="所属行业" width="150">
                        <template slot-scope="scope">
                            {{ scope.row.industry }}
                        </template>
                    </el-table-column>
                    <el-table-column align="center" label="股票全称" width="150">
                        <template slot-scope="scope">
                            {{ scope.row.fullname }}
                        </template>
                    </el-table-column>
                    <el-table-column align="center" label="英文全称" width="150">
                        <template slot-scope="scope">
                            {{ scope.row.enname }}
                        </template>
                    </el-table-column>
                    <el-table-column align="center" label="市场类型（主板/创业板/科创板/CDR）" width="150">
                        <template slot-scope="scope">
                            {{ scope.row.market }}
                        </template>
                    </el-table-column>
                    <el-table-column align="center" label="交易所代码" width="150">
                        <template slot-scope="scope">
                            {{ scope.row.exchange }}
                        </template>
                    </el-table-column>
                    <el-table-column align="center" label="交易货币" width="150">
                        <template slot-scope="scope">
                            {{ scope.row.currType }}
                        </template>
                    </el-table-column>
                    <el-table-column align="center" label="上市状态 L上市 D退市 P暂停上市" width="150">
                        <template slot-scope="scope">
                            {{ scope.row.listStatus }}
                        </template>
                    </el-table-column>
                    <el-table-column align="center" label="上市日期" width="150">
                        <template slot-scope="scope">
                            {{ scope.row.listDate }}
                        </template>
                    </el-table-column>
                    <el-table-column align="center" label="退市日期" width="150">
                        <template slot-scope="scope">
                            {{ scope.row.delistDate }}
                        </template>
                    </el-table-column>
                    <el-table-column align="center" label="是否沪深港通标的，N否 H沪股通 S深股通" width="150">
                        <template slot-scope="scope">
                            {{ scope.row.isHs }}
                        </template>
                    </el-table-column>
                    <el-table-column align="center" label="拼音缩写" width="150">
                        <template slot-scope="scope">
                            {{ scope.row.cnspell }}
                        </template>
                    </el-table-column>
            <el-table-column label="" align="center" width="330" class-name="small-padding fixed-width" fixed="right">
                <template slot-scope="{row}">
                    <el-button type="primary" plain icon="el-icon-data-line" size="mini" @click="viewDaily(row)">
                        查看日线行情
                    </el-button>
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
        <el-dialog title="个股基本信息编辑" :visible.sync="dialogFormVisible" :close-on-click-modal="false" top="50px" width="900px">
            <el-form ref="dataForm" class="edit-info-form" :model="temp" label-position="right" label-width="90px">
                <el-row :gutter="20">
                    <el-col :span="12">
                        <el-form-item label="TS代码" prop="tsCode">
                            <el-input v-model="temp.tsCode" placeholder="TS股票代码" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="股票代码" prop="symbol">
                            <el-input v-model="temp.symbol" placeholder="股票代码" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row :gutter="20">
                    <el-col :span="12">
                        <el-form-item label="股票名称" prop="name">
                            <el-input v-model="temp.name" placeholder="股票名称" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="拼音缩写" prop="cnspell">
                            <el-input v-model="temp.cnspell" placeholder="拼音缩写" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row :gutter="20">
                    <el-col :span="12">
                        <el-form-item label="地域" prop="area">
                            <el-input v-model="temp.area" placeholder="地域" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="所属行业" prop="industry">
                            <el-input v-model="temp.industry" placeholder="所属行业" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row :gutter="20">
                    <el-col :span="12">
                        <el-form-item label="股票全称" prop="fullname">
                            <el-input v-model="temp.fullname" placeholder="股票全称" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="英文全称" prop="enname">
                            <el-input v-model="temp.enname" placeholder="英文全称" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row :gutter="20">
                    <el-col :span="12">
                        <el-form-item label="市场类型" prop="market">
                            <el-select v-model="temp.market" placeholder="请选择" clearable style="width: 100%;">
                                <el-option v-for="item in marketOptions" :key="item.value" :label="item.label" :value="item.value" />
                            </el-select>
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="交易所" prop="exchange">
                            <el-select v-model="temp.exchange" placeholder="请选择" clearable style="width: 100%;">
                                <el-option v-for="item in exchangeOptions" :key="item.value" :label="item.label" :value="item.value" />
                            </el-select>
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row :gutter="20">
                    <el-col :span="12">
                        <el-form-item label="交易货币" prop="currType">
                            <el-input v-model="temp.currType" placeholder="交易货币" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="上市状态" prop="listStatus">
                            <el-select v-model="temp.listStatus" placeholder="请选择" clearable style="width: 100%;">
                                <el-option v-for="item in listStatusOptions" :key="item.value" :label="item.label" :value="item.value" />
                            </el-select>
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row :gutter="20">
                    <el-col :span="12">
                        <el-form-item label="上市日期" prop="listDate">
                            <el-date-picker v-model="temp.listDate" type="date" format="yyyyMMdd" value-format="yyyyMMdd" placeholder="选择日期" style="width: 100%;" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="退市日期" prop="delistDate">
                            <el-date-picker v-model="temp.delistDate" type="date" format="yyyyMMdd" value-format="yyyyMMdd" placeholder="选择日期" style="width: 100%;" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row :gutter="20">
                    <el-col :span="12">
                        <el-form-item label="沪深港通" prop="isHs">
                            <el-select v-model="temp.isHs" placeholder="请选择" clearable style="width: 100%;">
                                <el-option v-for="item in isHsOptions" :key="item.value" :label="item.label" :value="item.value" />
                            </el-select>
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
import { getStockBasicPageList, deleteStockBasicById, insertStockBasic, updateStockBasic, getStockBasicDetails } from '@/api/quantization/StockBasicApi'
import Pagination from '@/components/Pagination' // secondary package based on el-pagination
import { parseTime, renderHeaderTip } from '@/utils/index.js'
import waves from '@/directive/waves' // waves directive
import config from '@/config'

// 枚举选项：市场类型 / 交易所 / 上市状态 / 沪深港通标的
const MARKET_OPTIONS = [
  { value: '主板', label: '主板' },
  { value: '创业板', label: '创业板' },
  { value: '科创板', label: '科创板' },
  { value: 'CDR', label: 'CDR' }
]
const EXCHANGE_OPTIONS = [
  { value: 'SSE', label: 'SSE 上交所' },
  { value: 'SZSE', label: 'SZSE 深交所' }
]
const LIST_STATUS_OPTIONS = [
  { value: 'L', label: 'L 上市' },
  { value: 'D', label: 'D 退市' },
  { value: 'P', label: 'P 暂停上市' }
]
const IS_HS_OPTIONS = [
  { value: 'N', label: 'N 否' },
  { value: 'H', label: 'H 沪股通' },
  { value: 'S', label: 'S 深股通' }
]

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
          marketOptions: MARKET_OPTIONS,
          exchangeOptions: EXCHANGE_OPTIONS,
          listStatusOptions: LIST_STATUS_OPTIONS,
          isHsOptions: IS_HS_OPTIONS,
          listQuery: {
            tsCode: undefined,
            symbol: undefined,
            name: undefined,
            area: undefined,
            industry: undefined,
            fullname: undefined,
            enname: undefined,
            market: undefined,
            exchange: undefined,
            currType: undefined,
            listStatus: undefined,
            listDateStart: undefined,
            listDateEnd: undefined,
            delistDateStart: undefined,
            delistDateEnd: undefined,
            isHs: undefined,
            cnspell: undefined,
            pageIndex: 1,
            pageSize: 10
    },
      dialogFormVisible: false,
          temp: {
          tsCode: undefined,
          symbol: undefined,
          name: undefined,
          area: undefined,
          industry: undefined,
          fullname: undefined,
          enname: undefined,
          market: undefined,
          exchange: undefined,
          currType: undefined,
          listStatus: undefined,
          listDate: undefined,
          delistDate: undefined,
          isHs: undefined,
          cnspell: undefined
      },
      dialogStatus: 'insert'
  }
  },
  created() { // 初始化界面
      this.getPageList()
  },
  methods: {
      getPageList() { // 查询列表分页
       
          getStockBasicPageList(this.listQuery).then(response => {
              this.list = response.data === null ? [] : response.data.result
              this.total = response.data === null ? 0 : response.data.totalCount
          })
      },
      // 查看日线行情：在新标签页打开通用日线行情页面，通过query传入ts股票代码
      viewDaily(row) {
          const routeData = this.$router.resolve({
              path: '/quantization/basedata/DailyKline',
              query: { tsCode: row.tsCode }
          })
          window.open(routeData.href, '_blank')
      },
      deleteData(row) {
          this.$confirm('此操作将永久删除该记录, 是否继续?', '提示', {
              confirmButtonText: '确定',
              cancelButtonText: '取消',
              type: 'warning'
          }).then(() => {
              deleteStockBasicById(row).then(response => {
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
          updateStockBasic(this.temp).then(response => {
              this.dialogFormVisible = false
              this.getPageList()
          })
      },
      addData() {
          insertStockBasic(this.temp).then(response => {
              this.dialogFormVisible = false
              this.getPageList()
          })
      },
      editDataDialog(row) {
          this.dialogStatus = 'update'
          getStockBasicDetails(row).then(response => {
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
.date-sep {
  display: inline-block;
  width: 20px;
  text-align: center;
  color: #909399;
}
</style>
