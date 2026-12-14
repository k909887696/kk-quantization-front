<template>
    <div class="app-container">
        <div class="filter-container">
            <el-form :inline="true" label-width="110px" label-position="right">
                                        <el-row>
                        <el-form-item label=":">
                            <el-input v-model="listQuery.code" placeholder="" style="width: 300px;" class="filter-item" @keyup.enter.native="handleFilter" />
                        </el-form-item>
                        <el-form-item label=":">
                            <el-date-picker v-model="listQuery.tradeDateStart" type="date" format="yyyyMMdd" value-format="yyyyMMdd" style="width: 150px;" placeholder="选择时间" /> -
                            <el-date-picker v-model="listQuery.tradeDateEnd" type="date" format="yyyyMMdd" value-format="yyyyMMdd" style="width: 150px;" placeholder="选择时间" />
                        </el-form-item>
                        <el-form-item label=":">
                            <el-input v-model="listQuery.maxUpCount" placeholder="" style="width: 300px;" class="filter-item" @keyup.enter.native="handleFilter" />
                        </el-form-item>
                        </el-row>
                        <el-row>
                        <el-form-item label=":">
                            <el-input v-model="listQuery.maxDownCount" placeholder="" style="width: 300px;" class="filter-item" @keyup.enter.native="handleFilter" />
                        </el-form-item>
                        <el-form-item label=":">
                            <el-input v-model="listQuery.maxUp15dCount" placeholder="" style="width: 300px;" class="filter-item" @keyup.enter.native="handleFilter" />
                        </el-form-item>
                        <el-form-item label=":">
                            <el-input v-model="listQuery.maxDown15dCount" placeholder="" style="width: 300px;" class="filter-item" @keyup.enter.native="handleFilter" />
                        </el-form-item>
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
                    <el-table-column align="center" label="" width="150">
                        <template slot-scope="scope">
                            {{ scope.row.code }}
                        </template>
                    </el-table-column>
                    <el-table-column align="center" label="" width="150">
                        <template slot-scope="scope">
                            {{ scope.row.tradeDate }}
                        </template>
                    </el-table-column>
                    <el-table-column align="center" label="" width="150">
                        <template slot-scope="scope">
                            {{ scope.row.maxUpCount }}
                        </template>
                    </el-table-column>
                    <el-table-column align="center" label="" width="150">
                        <template slot-scope="scope">
                            {{ scope.row.maxDownCount }}
                        </template>
                    </el-table-column>
                    <el-table-column align="center" label="" width="150">
                        <template slot-scope="scope">
                            {{ scope.row.maxUp15dCount }}
                        </template>
                    </el-table-column>
                    <el-table-column align="center" label="" width="150">
                        <template slot-scope="scope">
                            {{ scope.row.maxDown15dCount }}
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
        <el-dialog title="个股异常波动信息编辑" :visible.sync="dialogFormVisible" :close-on-click-modal="false" top="50px">
            <el-form ref="dataForm" class="edit-info-form" :model="temp" label-position="right" label-width="110px" style="width: 400px; margin-left:50px;">
                        <el-form-item label="" prop="type">
                            <el-input v-model="temp.code"  placeholder="" />
                        </el-form-item>
                        <el-form-item label="" prop="type">
                            <el-date-picker v-model="temp.tradeDate" type="date" format="yyyyMMdd" value-format="yyyyMMdd" placeholder="选择时间" />
                        </el-form-item>
                        <el-form-item label="" prop="type">
                            <el-input v-model="temp.maxUpCount" oninput="value=value.replace(/[^0-9]/g,'')" />
                        </el-form-item>
                        <el-form-item label="" prop="type">
                            <el-input v-model="temp.maxDownCount" oninput="value=value.replace(/[^0-9]/g,'')" />
                        </el-form-item>
                        <el-form-item label="" prop="type">
                            <el-input v-model="temp.maxUp15dCount" oninput="value=value.replace(/[^0-9]/g,'')" />
                        </el-form-item>
                        <el-form-item label="" prop="type">
                            <el-input v-model="temp.maxDown15dCount" oninput="value=value.replace(/[^0-9]/g,'')" />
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
import { getStockFluctuationPageList, deleteStockFluctuationById, insertStockFluctuation, updateStockFluctuation, getStockFluctuationDetails } from '@/api/quantization/StockFluctuationApi'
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
      code: undefined,
              tradeDateStart: undefined,
              tradeDateEnd: undefined,
      maxUpCount: undefined,
      maxDownCount: undefined,
      maxUp15dCount: undefined,
      maxDown15dCount: undefined,
          pageIndex: 1,
          pageSize: 10
  },
      dialogFormVisible: false,
          temp: {
          code: undefined,
          tradeDate: undefined,
          maxUpCount: undefined,
          maxDownCount: undefined,
          maxUp15dCount: undefined,
          maxDown15dCount: undefined
      },
      dialogStatus: 'insert'
  }
  },
  created() { // 初始化界面
      this.getPageList()
  },
  methods: {
      getPageList() { // 查询列表分页
          getStockFluctuationPageList(this.listQuery).then(response => {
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
              deleteStockFluctuationById(row).then(response => {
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
          updateStockFluctuation(this.temp).then(response => {
              this.dialogFormVisible = false
              this.getPageList()
          })
      },
      addData() {
          insertStockFluctuation(this.temp).then(response => {
              this.dialogFormVisible = false
              this.getPageList()
          })
      },
      editDataDialog(row) {
          this.dialogStatus = 'update'
          getStockFluctuationDetails(row).then(response => {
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
