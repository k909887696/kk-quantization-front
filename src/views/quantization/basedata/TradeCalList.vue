<template>
    <div class="app-container">
        <div class="filter-container">
            <el-form :model="listQuery" label-width="90px" label-position="right">
                <el-row :gutter="20">
                    <el-col :span="8">
                        <el-form-item label="交易所">
                            <el-input v-model="listQuery.exchange" placeholder="SSE上交所 / SZSE深交所" style="width: 100%;" @keyup.enter.native="handleSearch" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="8">
                        <el-form-item label="日历日期">
                            <el-date-picker v-model="listQuery.calDateStart" type="date" format="yyyyMMdd" value-format="yyyyMMdd" style="width: calc(50% - 12px);" placeholder="开始日期" />
                            <span class="date-sep">-</span>
                            <el-date-picker v-model="listQuery.calDateEnd" type="date" format="yyyyMMdd" value-format="yyyyMMdd" style="width: calc(50% - 12px);" placeholder="结束日期" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="8">
                        <el-form-item label="是否交易">
                            <el-select v-model="listQuery.isOpen" placeholder="全部" clearable style="width: 100%;">
                                <el-option label="休市 (0)" value="0" />
                                <el-option label="交易 (1)" value="1" />
                            </el-select>
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row :gutter="20">
                    <el-col :span="8">
                        <el-form-item label="上一交易日">
                            <el-date-picker v-model="listQuery.pretradeDateStart" type="date" format="yyyyMMdd" value-format="yyyyMMdd" style="width: calc(50% - 12px);" placeholder="开始日期" />
                            <span class="date-sep">-</span>
                            <el-date-picker v-model="listQuery.pretradeDateEnd" type="date" format="yyyyMMdd" value-format="yyyyMMdd" style="width: calc(50% - 12px);" placeholder="结束日期" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row justify="center" type="flex">
                    <el-button v-waves class="filter-item" type="primary" icon="el-icon-search" @click="handleSearch">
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
        <div class="view-switch-bar">
            <el-radio-group v-model="viewMode" size="mini">
                <el-radio-button label="table">数据表格</el-radio-button>
                <el-radio-button label="calendar">日历视图</el-radio-button>
            </el-radio-group>
        </div>
        <div v-show="viewMode === 'table'">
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
                    <el-table-column align="center" label="交易所 SSE上交所 SZSE深交所" width="150">
                        <template slot-scope="scope">
                            {{ scope.row.exchange }}
                        </template>
                    </el-table-column>
                    <el-table-column align="center" label="日历日期" width="150">
                        <template slot-scope="scope">
                            {{ scope.row.calDate }}
                        </template>
                    </el-table-column>
                    <el-table-column align="center" label="是否交易 0休市 1交易" width="150">
                        <template slot-scope="scope">
                            {{ scope.row.isOpen }}
                        </template>
                    </el-table-column>
                    <el-table-column align="center" label="上一个交易日" width="150">
                        <template slot-scope="scope">
                            {{ scope.row.pretradeDate }}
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
        </div>
        <div v-show="viewMode === 'calendar'" class="calendar-view">
            <trade-calendar
                ref="tradeCalendar"
                v-model="calendarDate"
                :exchange="listQuery.exchange"
                :is-open="listQuery.isOpen"
                @date-click="handleCalendarClick"
            />
        </div>
        <el-dialog title="交易日历编辑" :visible.sync="dialogFormVisible" :close-on-click-modal="false" top="50px" width="520px">
            <el-form ref="dataForm" class="edit-info-form" :model="temp" label-position="right" label-width="110px">
                <el-form-item label="交易所" prop="exchange">
                    <el-input v-model="temp.exchange" placeholder="SSE上交所 / SZSE深交所" />
                </el-form-item>
                <el-form-item label="日历日期" prop="calDate">
                    <el-input v-model="temp.calDate" placeholder="日历日期" />
                </el-form-item>
                <el-form-item label="是否交易" prop="isOpen">
                    <el-select v-model="temp.isOpen" placeholder="请选择" style="width: 100%;">
                        <el-option label="休市 (0)" value="0" />
                        <el-option label="交易 (1)" value="1" />
                    </el-select>
                </el-form-item>
                <el-form-item label="上一交易日" prop="pretradeDate">
                    <el-date-picker v-model="temp.pretradeDate" type="date" format="yyyyMMdd" value-format="yyyyMMdd" placeholder="选择日期" style="width: 100%;" />
                </el-form-item>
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
import { getTradeCalPageList, deleteTradeCalById, insertTradeCal, updateTradeCal, getTradeCalDetails } from '@/api/quantization/TradeCalApi'
import Pagination from '@/components/Pagination' // secondary package based on el-pagination
import TradeCalendar from '@/components/TradeCalendar'
import { parseTime, renderHeaderTip } from '@/utils/index.js'
import waves from '@/directive/waves' // waves directive
import config from '@/config'
export default {
  components: { Pagination, TradeCalendar },
  directives: { waves },
  filters: {

  },
  data() {
      return {
          empty_tip: config.table_list_empty_tip,
          list: null,
          total: 0,
          listQuery: {
      exchange: undefined,
              calDateStart: undefined,
              calDateEnd: undefined,
      isOpen: undefined,
              pretradeDateStart: undefined,
              pretradeDateEnd: undefined,
          pageIndex: 1,
          pageSize: 10
  },
      dialogFormVisible: false,
          temp: {
          exchange: undefined,
          calDate: undefined,
          isOpen: undefined,
          pretradeDate: undefined
      },
      dialogStatus: 'insert',
      viewMode: 'calendar',
      calendarDate: new Date()
  }
  },
  watch: {
      viewMode(val) {
          if (val === 'table') {
              this.getPageList()
          }
      }
  },
  created() { // 初始化界面：默认日历模式，日历控件自行加载数据
  },
  methods: {
      getPageList() { // 查询列表分页
          getTradeCalPageList(this.listQuery).then(response => {
              this.list = response.data === null ? [] : response.data.result
              this.total = response.data === null ? 0 : response.data.totalCount
          })
      },
      handleSearch() { // 按当前视图模式刷新数据
          if (this.viewMode === 'calendar') {
              if (this.$refs.tradeCalendar) {
                  this.$refs.tradeCalendar.loadData()
              }
          } else {
              this.getPageList()
          }
      },
      // 点击日历格子：有记录则编辑，无记录则新增并预填日期
      handleCalendarClick(payload) {
          if (payload.record) {
              this.editDataDialog(payload.record)
          } else {
              this.addDataDialog({ exchange: this.listQuery.exchange, calDate: payload.calDate })
          }
      },
      deleteData(row) {
          this.$confirm('此操作将永久删除该记录, 是否继续?', '提示', {
              confirmButtonText: '确定',
              cancelButtonText: '取消',
              type: 'warning'
          }).then(() => {
              deleteTradeCalById(row).then(response => {
                  this.dialogFormVisible = false
                  this.handleSearch()
              })
          }).catch(() => {
              this.$message({
                  type: 'info',
                  message: '已取消删除!'
              })
          })
      },
      updateData() {
          updateTradeCal(this.temp).then(response => {
              this.dialogFormVisible = false
              this.handleSearch()
          })
      },
      addData() {
          insertTradeCal(this.temp).then(response => {
              this.dialogFormVisible = false
              this.handleSearch()
          })
      },
      editDataDialog(row) {
          this.dialogStatus = 'update'
          getTradeCalDetails(row).then(response => {
              this.temp = Object.assign({}, response.data === null ? row : response.data) // copy obj
              this.temp.isOpen = this.temp.isOpen === null || this.temp.isOpen === undefined ? undefined : String(this.temp.isOpen)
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
.view-switch-bar {
  margin-bottom: 10px;
}
.calendar-view {
  margin-top: 10px;
}
</style>
