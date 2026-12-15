<template>
  <div class="app-container kline-page">
    <!-- 页头：返回 + 标题 + 刷新 -->
    <div class="kline-header">
      <el-button size="mini" icon="el-icon-back" @click="goBack">返回</el-button>
      <span class="kline-title">日线行情</span>
      <span v-if="tsCode" class="kline-sub">{{ tsCode }}</span>
      <span v-if="stockName" class="kline-sub">{{ stockName }}</span>
      <div class="kline-header-right">
        <el-button size="mini" icon="el-icon-refresh" :loading="loading" @click="loadDaily">刷新</el-button>
      </div>
    </div>

    <!-- 查询条件：股票 + 交易时间范围 -->
    <div class="filter-container">
      <el-form :inline="true" label-width="76px" label-position="right">
        <el-form-item label="股票">
          <el-select
            v-model="tsCode"
            filterable
            remote
            :remote-method="searchStock"
            :loading="stockLoading"
            placeholder="输入代码或名称搜索"
            style="width: 260px;"
            @change="handleStockChange"
            @visible-change="handleStockVisible"
          >
            <el-option
              v-for="item in stockOptions"
              :key="item.tsCode"
              :label="item.tsCode + ' ' + (item.name || '')"
              :value="item.tsCode"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="交易日期">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            align="right"
            unlink-panels
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            format="yyyyMMdd"
            value-format="yyyyMMdd"
            :picker-options="pickerOptions"
            style="width: 300px;"
          />
        </el-form-item>
        <el-form-item>
          <el-button v-waves type="primary" icon="el-icon-search" @click="loadDaily">查询</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- K线图 -->
    <div v-loading="loading" class="kline-chart-wrap">
      <div ref="chart" class="kline-chart" />
      <!-- 中间副图指标切换：位于K线主图与副图之间的空隙左侧 -->
      <div v-if="dailyList.length" class="kline-sub-indicator">
        <span class="kline-indicator-label">指标</span>
        <el-select v-model="indicator" size="mini" style="width: 110px;" @change="handleIndicatorChange">
          <el-option v-for="item in indicatorOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </div>
      <div v-if="dailyList.length" class="kline-ma-bar">
        <span v-if="hoverDate" class="kline-ma-date">{{ hoverDate }}</span>
        <span class="kline-ma-item kline-ma5">MA5: {{ formatMa(hoverMa.ma5) }}</span>
        <span class="kline-ma-item kline-ma10">MA10: {{ formatMa(hoverMa.ma10) }}</span>
        <span class="kline-ma-item kline-ma20">MA20: {{ formatMa(hoverMa.ma20) }}</span>
        <span class="kline-ma-item kline-ma60">MA60: {{ formatMa(hoverMa.ma60) }}</span>
      </div>
      <div v-if="!loading && !dailyList.length" class="kline-chart-empty">暂无日线行情数据</div>
    </div>

    <!-- 行情明细 -->
    <el-table
      :data="pagedList"
      border
      fit
      highlight-current-row
      style="width: 100%;"
    >
      <template slot="empty">
        {{ emptyTip }}
      </template>
      <el-table-column align="center" label="交易日期" width="130">
        <template slot-scope="scope">
          {{ formatDate(scope.row.tradeDate) }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="开盘价" width="120">
        <template slot-scope="scope">
          {{ scope.row.open }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="最高价" width="120">
        <template slot-scope="scope">
          {{ scope.row.high }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="最低价" width="120">
        <template slot-scope="scope">
          {{ scope.row.low }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="收盘价" width="120">
        <template slot-scope="scope">
          {{ scope.row.close }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="上一日收盘价" width="130">
        <template slot-scope="scope">
          {{ scope.row.preClose }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="涨跌额" width="110">
        <template slot-scope="scope">
          <span :class="pctClass(scope.row.change)">{{ scope.row.change }}</span>
        </template>
      </el-table-column>
      <el-table-column align="center" label="涨跌幅%" width="110">
        <template slot-scope="scope">
          <span :class="pctClass(scope.row.pctChg)">{{ scope.row.pctChg }}</span>
        </template>
      </el-table-column>
      <el-table-column align="center" label="成交量(手)" width="130">
        <template slot-scope="scope">
          {{ scope.row.vol }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="成交额(万元)" width="130">
        <template slot-scope="scope">
          {{ formatAmountWan(scope.row.amount) }}
        </template>
      </el-table-column>
    </el-table>
    <pagination
      v-show="total > 0"
      :total="total"
      :page.sync="listQuery.pageIndex"
      :limit.sync="listQuery.pageSize"
      :auto-scroll="false"
    />
  </div>
</template>

<script>
import { getDailyPageList } from '@/api/quantization/DailyApi'
import { getStockBasicDetails, getStockBasicPageList } from '@/api/quantization/StockBasicApi'
import Pagination from '@/components/Pagination'
import { parseTime, addTime } from '@/utils/index.js'
import waves from '@/directive/waves'
import config from '@/config'
import * as echarts from 'echarts'

// A股配色：涨红跌绿
const UP_COLOR = '#ef232a'
const DOWN_COLOR = '#14b143'
// 副图指标线配色
const SUB_COLORS = ['#5470c6', '#e6a23c', '#ee6666']

// 生成最近N个月的日期范围（用于日期快捷选项）
function buildRecentRange(months) {
  const end = new Date()
  const start = new Date()
  start.setMonth(start.getMonth() - months)
  return [start, end]
}

export default {
  name: 'DailyKline',
  components: { Pagination },
  directives: { waves },
  data() {
    // 默认查询最近一年交易日
    const listEnd = parseTime(new Date(), '{y}{m}{d}')
    const listStart = parseTime(addTime(new Date(), -12, 'month'), '{y}{m}{d}')
    return {
      emptyTip: config.table_list_empty_tip,
      tsCode: this.$route.query.tsCode || '',
      stockName: '',
      // 股票下拉框：默认包含跳转传入的股票，首次展开时加载全部股票供搜索切换
      stockOptions: [],
      allStocks: [],
      stockListLoaded: false,
      stockLoading: false,
      stockSearchSeq: 0,
      dateRange: [listStart, listEnd],
      loading: false,
      dailyList: [],
      listQuery: {
        pageIndex: 1,
        pageSize: 20
      },
      chart: null,
      requestSeq: 0,
      // 中间副图指标：KDJ / ROC / RSI
      indicator: 'KDJ',
      indicatorOptions: [
        { label: 'KDJ', value: 'KDJ' },
        { label: 'ROC', value: 'ROC' },
        { label: 'RSI', value: 'RSI' }
      ],
      // 鼠标所在位置的均线数据
      maValues: {},
      // 当前副图指标的数值（用于悬浮框展示）
      subIndicatorData: null,
      // 副图指标金叉/死叉信息，key为交易日期
      subCrossMap: {},
      // 均线交叉点信息，key为交易日期
      crossMap: {},
      hoverDate: '',
      hoverMa: { ma5: null, ma10: null, ma20: null, ma60: null },
      firstLoad: true,
      pickerOptions: {
        shortcuts: [
          { text: '最近3个月', onClick: picker => picker.$emit('pick', buildRecentRange(3)) },
          { text: '最近6个月', onClick: picker => picker.$emit('pick', buildRecentRange(6)) },
          { text: '最近1年', onClick: picker => picker.$emit('pick', buildRecentRange(12)) },
          { text: '最近3年', onClick: picker => picker.$emit('pick', buildRecentRange(36)) }
        ]
      }
    }
  },
  computed: {
    total() {
      return this.dailyList.length
    },
    // 表格按交易日期倒序展示（最新在前），分页在前端完成
    pagedList() {
      const descList = this.dailyList.slice().reverse()
      const start = (this.listQuery.pageIndex - 1) * this.listQuery.pageSize
      return descList.slice(start, start + this.listQuery.pageSize)
    }
  },
  watch: {
    // 同一路由不同股票间跳转时组件会复用，需重新加载
    '$route.query.tsCode'(val) {
      const code = val || ''
      if (code === this.tsCode) {
        return
      }
      this.tsCode = code
      this.ensureOption({ tsCode: code, name: '' })
      this.loadStockInfo()
      this.loadDaily()
    }
  },
  mounted() {
    this.chart = echarts.init(this.$refs.chart)
    this.chart.on('updateAxisPointer', this.handleAxisPointer)
    this.chart.on('globalout', this.handleChartOut)
    window.addEventListener('resize', this.handleResize)
    // 先用跳转传入的编码占位，随后由详情接口补全名称
    this.ensureOption({ tsCode: this.tsCode, name: '' })
    this.loadStockInfo()
    this.loadDaily()
  },
  activated() {
    // 页面被keep-alive缓存，从其他页面再次进入时刷新数据
    if (!this.firstLoad) {
      this.loadDaily()
      this.$nextTick(() => this.handleResize())
    }
    this.firstLoad = false
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.handleResize)
    if (this.chart) {
      this.chart.dispose()
      this.chart = null
    }
  },
  methods: {
    // 股票名称，失败不影响行情展示
    loadStockInfo() {
      const code = this.tsCode
      if (!code) {
        return
      }
      getStockBasicDetails({ tsCode: code }, false, false).then(response => {
        if (code !== this.tsCode) {
          return
        }
        const name = response.data ? (response.data.name || '') : ''
        if (name) {
          this.stockName = name
          this.ensureOption({ tsCode: code, name: name })
        }
      }).catch(() => {})
    },
    // 保证下拉选项里始终有当前选中的股票，并补全名称
    ensureOption(item) {
      if (!item || !item.tsCode) {
        return
      }
      const exists = this.stockOptions.find(option => option.tsCode === item.tsCode)
      if (exists) {
        if (!exists.name && item.name) {
          exists.name = item.name
        }
        return
      }
      this.stockOptions.unshift({ tsCode: item.tsCode, name: item.name || '' })
    },
    currentOption() {
      if (!this.tsCode) {
        return null
      }
      return { tsCode: this.tsCode, name: this.stockName || '' }
    },
    // 股票下拉搜索：首次展开时加载全部股票并缓存，之后本地按代码/名称/拼音过滤
    searchStock(keyword) {
      const kw = (keyword || '').trim().toLowerCase()
      const apply = () => {
        let list
        if (!kw) {
          list = this.allStocks.slice(0, 100)
        } else {
          list = this.allStocks.filter(item => {
            return (item.tsCode && item.tsCode.toLowerCase().includes(kw)) ||
              (item.name && item.name.toLowerCase().includes(kw)) ||
              (item.cnspell && item.cnspell.toLowerCase().includes(kw))
          }).slice(0, 100)
        }
        const options = list.map(item => ({ tsCode: item.tsCode, name: item.name || '' }))
        const current = this.currentOption()
        if (current && !options.some(option => option.tsCode === current.tsCode)) {
          options.unshift(current)
        }
        this.stockOptions = options
      }
      if (this.stockListLoaded) {
        apply()
        return
      }
      const seq = ++this.stockSearchSeq
      this.stockLoading = true
      getStockBasicPageList({ pageIndex: 1, pageSize: 10000 }, false, false).then(response => {
        if (seq !== this.stockSearchSeq) {
          return
        }
        this.allStocks = response.data && response.data.result ? response.data.result : []
        this.stockListLoaded = true
        this.stockLoading = false
        apply()
      }).catch(() => {
        if (seq !== this.stockSearchSeq) {
          return
        }
        this.stockLoading = false
      })
    },
    handleStockVisible(visible) {
      if (visible && !this.stockListLoaded) {
        this.searchStock('')
      }
    },
    // 切换股票：同步到路由query（刷新/复制链接保持当前股票）并重新加载行情
    handleStockChange(tsCode) {
      const option = this.stockOptions.find(item => item.tsCode === tsCode)
      this.stockName = option ? (option.name || '') : ''
      this.ensureOption({ tsCode: tsCode, name: this.stockName })
      this.$router.replace({
        path: this.$route.path,
        query: Object.assign({}, this.$route.query, { tsCode: tsCode })
      }).catch(() => {})
      this.loadDaily()
    },
    loadDaily() {
      if (!this.tsCode) {
        this.$message.error('缺少股票代码')
        return
      }
      const range = this.dateRange || []
      const params = {
        tsCode: this.tsCode,
        tradeDateStart: range[0] || undefined,
        tradeDateEnd: range[1] || undefined,
        pageIndex: 1,
        pageSize: 10000
      }
      const seq = ++this.requestSeq
      this.loading = true
      getDailyPageList(params, false, false).then(response => {
        if (seq !== this.requestSeq) {
          return
        }
        const rows = response.data && response.data.result ? response.data.result : []
        // 后端未指定排序，按交易日期升序排列，K线由旧到新
        this.dailyList = rows.slice().sort((a, b) => {
          if (a.tradeDate === b.tradeDate) {
            return 0
          }
          return a.tradeDate > b.tradeDate ? 1 : -1
        })
        this.listQuery.pageIndex = 1
        this.loading = false
        this.$nextTick(() => this.renderChart())
      }).catch(() => {
        if (seq !== this.requestSeq) {
          return
        }
        this.dailyList = []
        this.loading = false
        this.$nextTick(() => this.renderChart())
      })
    },
    renderChart() {
      if (!this.chart) {
        return
      }
      if (!this.dailyList.length) {
        this.chart.clear()
        this.maValues = {}
        this.crossMap = {}
        this.subIndicatorData = null
        this.subCrossMap = {}
        this.hoverDate = ''
        this.hoverMa = { ma5: null, ma10: null, ma20: null, ma60: null }
        return
      }
      const dates = this.dailyList.map(row => this.formatDate(row.tradeDate))
      // candlestick数据格式：[开盘, 收盘, 最低, 最高]
      const klineData = this.dailyList.map(row => [row.open, row.close, row.low, row.high])
      const volumeData = this.dailyList.map(row => ({
        value: row.vol || 0,
        itemStyle: { color: (row.close || 0) >= (row.open || 0) ? UP_COLOR : DOWN_COLOR }
      }))
      // 主图固定展示MA均线及金叉/死叉标记
      const ma5 = this.calcMA(5)
      const ma10 = this.calcMA(10)
      const ma20 = this.calcMA(20)
      const ma60 = this.calcMA(60)
      this.maValues = { ma5: ma5, ma10: ma10, ma20: ma20, ma60: ma60 }
      // 计算均线交叉点：MA5与MA10、MA5与MA60
      const cross10 = this.calcCross(ma5, ma10, 'MA5/MA10')
      const cross60 = this.calcCross(ma5, ma60, 'MA5/MA60')
      const crossMap = {}
      Object.keys(cross10.map).forEach(date => {
        crossMap[date] = (crossMap[date] || []).concat(cross10.map[date])
      })
      Object.keys(cross60.map).forEach(date => {
        crossMap[date] = (crossMap[date] || []).concat(cross60.map[date])
      })
      this.crossMap = crossMap
      // 中间副图指标：KDJ / ROC / RSI
      let subNames = []
      let subValueArrays = []
      if (this.indicator === 'ROC') {
        const roc = this.calcROC(12, 6)
        subNames = ['ROC', 'ROCMA']
        subValueArrays = [roc.roc, roc.rocma]
      } else if (this.indicator === 'RSI') {
        const rsi = this.calcRSI([6, 12, 24])
        subNames = rsi.names
        subValueArrays = rsi.values
      } else {
        const kdj = this.calcKDJ()
        subNames = ['K', 'D', 'J']
        subValueArrays = [kdj.k, kdj.d, kdj.j]
      }
      this.subIndicatorData = { names: subNames, series: subValueArrays }
      // 副图指标金叉/死叉：取指标的前两条线（K/D、ROC/ROCMA、RSI6/RSI12）计算交叉点
      const subCross = this.calcCross(subValueArrays[0], subValueArrays[1], subNames[0] + '/' + subNames[1])
      this.subCrossMap = subCross.map
      // 默认展示最新一天（升序排序后的最后一条）的均线数据
      this.updateHoverMa(this.dailyList.length - 1)
      const mainXAxis = {
        type: 'category',
        data: dates,
        boundaryGap: true,
        axisLine: { lineStyle: { color: '#c0c4cc' }},
        axisLabel: { color: '#606266' },
        min: 'dataMin',
        max: 'dataMax'
      }
      const hiddenXAxis = gridIndex => ({
        type: 'category',
        gridIndex: gridIndex,
        data: dates,
        boundaryGap: true,
        axisLine: { lineStyle: { color: '#c0c4cc' }},
        axisTick: { show: false },
        axisLabel: { show: false },
        min: 'dataMin',
        max: 'dataMax'
      })
      const priceYAxis = {
        scale: true,
        splitLine: { lineStyle: { color: '#ebeef5' }},
        axisLabel: { color: '#606266' }
      }
      const subYAxis = gridIndex => ({
        gridIndex: gridIndex,
        scale: true,
        splitNumber: 2,
        splitLine: { show: false },
        axisLabel: { color: '#606266' }
      })
      // 三段布局：K线主图 / 指标副图 / 成交量
      const grid = [
        { left: 64, right: 24, top: 48, height: '38%' },
        { left: 64, right: 24, top: '56%', height: '16%' },
        { left: 64, right: 24, top: '77%', height: '10%' }
      ]
      const xAxis = [mainXAxis, hiddenXAxis(1), hiddenXAxis(2)]
      const yAxis = [priceYAxis, subYAxis(1), subYAxis(2)]
      const xAxisIndexes = [0, 1, 2]
      const subSeries = subNames.map((name, index) => ({
        name: name,
        type: 'line',
        xAxisIndex: 1,
        yAxisIndex: 1,
        data: subValueArrays[index],
        smooth: true,
        showSymbol: false,
        lineStyle: { width: 1, color: SUB_COLORS[index] },
        itemStyle: { color: SUB_COLORS[index] }
      }))
      const subCrossSeries = [
        {
          name: subNames[0] + '/' + subNames[1] + '金叉',
          type: 'custom',
          xAxisIndex: 1,
          yAxisIndex: 1,
          data: subCross.golden,
          encode: { x: 0, y: 1 },
          z: 10,
          renderItem: (params, api) => this.renderCrossMarker(params, api, 'up', UP_COLOR)
        },
        {
          name: subNames[0] + '/' + subNames[1] + '死叉',
          type: 'custom',
          xAxisIndex: 1,
          yAxisIndex: 1,
          data: subCross.death,
          encode: { x: 0, y: 1 },
          z: 10,
          renderItem: (params, api) => this.renderCrossMarker(params, api, 'down', DOWN_COLOR)
        }
      ]
      const series = [
        {
          name: '日K',
          type: 'candlestick',
          data: klineData,
          itemStyle: {
            color: UP_COLOR,
            color0: DOWN_COLOR,
            borderColor: UP_COLOR,
            borderColor0: DOWN_COLOR
          }
        },
        {
          name: 'MA5',
          type: 'line',
          data: ma5,
          smooth: true,
          showSymbol: false,
          lineStyle: { width: 1, color: '#5470c6' },
          itemStyle: { color: '#5470c6' }
        },
        {
          name: 'MA10',
          type: 'line',
          data: ma10,
          smooth: true,
          showSymbol: false,
          lineStyle: { width: 1, color: '#91cc75' },
          itemStyle: { color: '#91cc75' }
        },
        {
          name: 'MA20',
          type: 'line',
          data: ma20,
          smooth: true,
          showSymbol: false,
          lineStyle: { width: 1, color: '#fac858' },
          itemStyle: { color: '#fac858' }
        },
        {
          name: 'MA60',
          type: 'line',
          data: ma60,
          smooth: true,
          showSymbol: false,
          lineStyle: { width: 1, color: '#ee6666' },
          itemStyle: { color: '#ee6666' }
        },
        {
          name: 'MA5/MA10金叉',
          type: 'custom',
          data: cross10.golden,
          encode: { x: 0, y: 1 },
          z: 10,
          renderItem: (params, api) => this.renderCrossMarker(params, api, 'up', UP_COLOR)
        },
        {
          name: 'MA5/MA10死叉',
          type: 'custom',
          data: cross10.death,
          encode: { x: 0, y: 1 },
          z: 10,
          renderItem: (params, api) => this.renderCrossMarker(params, api, 'down', DOWN_COLOR)
        },
        {
          name: 'MA5/MA60金叉',
          type: 'custom',
          data: cross60.golden,
          encode: { x: 0, y: 1 },
          z: 10,
          renderItem: (params, api) => this.renderCrossMarker(params, api, 'up', UP_COLOR)
        },
        {
          name: 'MA5/MA60死叉',
          type: 'custom',
          data: cross60.death,
          encode: { x: 0, y: 1 },
          z: 10,
          renderItem: (params, api) => this.renderCrossMarker(params, api, 'down', DOWN_COLOR)
        }
      ].concat(subSeries).concat(subCrossSeries).concat([
        {
          name: '成交量',
          type: 'bar',
          xAxisIndex: 2,
          yAxisIndex: 2,
          data: volumeData
        }
      ])
      const option = {
        animation: false,
        legend: [
          {
            data: ['日K', 'MA5', 'MA10', 'MA20', 'MA60'],
            top: 4
          },
          {
            data: subNames,
            top: '54%',
            right: 24
          }
        ],
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'cross' },
          formatter: this.tooltipFormatter
        },
        axisPointer: {
          link: [{ xAxisIndex: 'all' }]
        },
        grid: grid,
        xAxis: xAxis,
        yAxis: yAxis,
        dataZoom: [
          { type: 'inside', xAxisIndex: xAxisIndexes, start: 0, end: 100 },
          { type: 'slider', xAxisIndex: xAxisIndexes, top: '90%', height: 18, start: 0, end: 100 }
        ],
        series: series
      }
      this.chart.setOption(option, true)
    },
    // 切换中间副图指标后重绘图表
    handleIndicatorChange() {
      this.renderChart()
    },
    // 绘制均线交叉标记：底部小箭头 + 灰色虚线连接到交叉点
    renderCrossMarker(params, api, direction, color) {
      const point = api.coord([api.value(0), api.value(1)])
      const coordSys = params.coordSys
      const x = point[0]
      const crossY = point[1]
      const size = 8
      // 小箭头放在K线主图底部，底边距网格底部留2px
      const baseY = coordSys.y + coordSys.height - 2
      let trianglePoints
      let lineEndY
      if (direction === 'up') {
        // 金叉：三角朝上，顶点在上
        const apexY = baseY - size
        trianglePoints = [[x, apexY], [x - size / 2, baseY], [x + size / 2, baseY]]
        lineEndY = apexY
      } else {
        // 死叉：三角朝下，顶点在下
        const topY = baseY - size
        trianglePoints = [[x, baseY], [x - size / 2, topY], [x + size / 2, topY]]
        lineEndY = topY
      }
      const children = []
      if (crossY < lineEndY) {
        children.push({
          type: 'polyline',
          shape: { points: [[x, crossY], [x, lineEndY]] },
          style: { stroke: '#909399', lineWidth: 1, lineDash: [3, 3], fill: 'none' }
        })
      }
      children.push({
        type: 'polygon',
        shape: { points: trianglePoints },
        style: { fill: color, stroke: '#fff', lineWidth: 0.5 }
      })
      return { type: 'group', children: children }
    },
    // 计算短均线与长均线的交叉点，金叉/死叉数据用于图表标记，map用于悬浮框展示
    calcCross(shortArr, longArr, label) {
      const golden = []
      const death = []
      const map = {}
      for (let i = 1; i < this.dailyList.length; i++) {
        const s = shortArr[i]
        const l = longArr[i]
        const ps = shortArr[i - 1]
        const pl = longArr[i - 1]
        if (s === null || s === undefined || l === null || l === undefined ||
          ps === null || ps === undefined || pl === null || pl === undefined) {
          continue
        }
        const diff = s - l
        const prevDiff = ps - pl
        let type = ''
        if (prevDiff < 0 && diff > 0) {
          type = 'golden'
          golden.push([i, s])
        } else if (prevDiff > 0 && diff < 0) {
          type = 'death'
          death.push([i, s])
        }
        if (type) {
          const date = this.formatDate(this.dailyList[i].tradeDate)
          if (!map[date]) {
            map[date] = []
          }
          map[date].push({
            type: type,
            text: label + (type === 'golden' ? ' 金叉' : ' 死叉')
          })
        }
      }
      return { golden: golden, death: death, map: map }
    },
    // 简单移动平均，天数不足时补空
    calcMA(dayCount) {
      const result = []
      for (let i = 0; i < this.dailyList.length; i++) {
        if (i < dayCount - 1) {
          result.push(null)
          continue
        }
        let sum = 0
        for (let j = 0; j < dayCount; j++) {
          sum += this.dailyList[i - j].close || 0
        }
        result.push(Number((sum / dayCount).toFixed(2)))
      }
      return result
    },
    // KDJ指标（9,3,3），K/D初始值50，J=3K-2D
    calcKDJ() {
      const kArr = []
      const dArr = []
      const jArr = []
      let prevK = 50
      let prevD = 50
      for (let i = 0; i < this.dailyList.length; i++) {
        const start = Math.max(0, i - 8)
        let llv = null
        let hhv = null
        for (let j = start; j <= i; j++) {
          const lowVal = Number(this.dailyList[j].low)
          const highVal = Number(this.dailyList[j].high)
          if (!isNaN(lowVal) && (llv === null || lowVal < llv)) {
            llv = lowVal
          }
          if (!isNaN(highVal) && (hhv === null || highVal > hhv)) {
            hhv = highVal
          }
        }
        const closeVal = Number(this.dailyList[i].close)
        let rsv = 50
        if (!isNaN(closeVal) && llv !== null && hhv !== null && hhv !== llv) {
          rsv = (closeVal - llv) / (hhv - llv) * 100
        }
        const k = prevK * 2 / 3 + rsv / 3
        const d = prevD * 2 / 3 + k / 3
        const jVal = 3 * k - 2 * d
        prevK = k
        prevD = d
        kArr.push(Number(k.toFixed(2)))
        dArr.push(Number(d.toFixed(2)))
        jArr.push(Number(jVal.toFixed(2)))
      }
      return { k: kArr, d: dArr, j: jArr }
    },
    // ROC指标：ROC=(收盘-前N日收盘)/前N日收盘*100，ROCMA为ROC的M日简单均线
    calcROC(period, maPeriod) {
      const roc = []
      for (let i = 0; i < this.dailyList.length; i++) {
        if (i < period) {
          roc.push(null)
          continue
        }
        const closeVal = Number(this.dailyList[i].close)
        const prevClose = Number(this.dailyList[i - period].close)
        if (isNaN(closeVal) || isNaN(prevClose) || prevClose === 0) {
          roc.push(null)
          continue
        }
        roc.push(Number(((closeVal - prevClose) / prevClose * 100).toFixed(2)))
      }
      const rocma = []
      for (let i = 0; i < roc.length; i++) {
        if (i < maPeriod - 1) {
          rocma.push(null)
          continue
        }
        let sum = 0
        let valid = true
        for (let j = 0; j < maPeriod; j++) {
          const val = roc[i - j]
          if (val === null || val === undefined) {
            valid = false
            break
          }
          sum += val
        }
        rocma.push(valid ? Number((sum / maPeriod).toFixed(2)) : null)
      }
      return { roc: roc, rocma: rocma }
    },
    // RSI指标（SMA平滑），首日无涨跌数据补空
    calcRSI(periods) {
      const names = []
      const values = []
      periods.forEach(period => {
        const arr = [null]
        let avgUp = 0
        let avgDown = 0
        for (let i = 1; i < this.dailyList.length; i++) {
          const closeVal = Number(this.dailyList[i].close)
          const prevClose = Number(this.dailyList[i - 1].close)
          const diff = (isNaN(closeVal) || isNaN(prevClose)) ? 0 : closeVal - prevClose
          const up = diff > 0 ? diff : 0
          const down = diff < 0 ? -diff : 0
          if (i === 1) {
            avgUp = up
            avgDown = down
          } else {
            avgUp = (up + (period - 1) * avgUp) / period
            avgDown = (down + (period - 1) * avgDown) / period
          }
          const total = avgUp + avgDown
          const rsi = total === 0 ? 50 : avgUp / total * 100
          arr.push(Number(rsi.toFixed(2)))
        }
        names.push('RSI' + period)
        values.push(arr)
      })
      return { names: names, values: values }
    },
    tooltipFormatter(params) {
      if (!params || !params.length) {
        return ''
      }
      const axisValue = params[0].axisValue
      const row = this.dailyList.find(item => this.formatDate(item.tradeDate) === axisValue) ||
        this.dailyList[params[0].dataIndex]
      if (!row) {
        return ''
      }
      const color = (row.pctChg || 0) >= 0 ? UP_COLOR : DOWN_COLOR
      const lines = [
        `<div style="font-weight:600;margin-bottom:4px;">${this.formatDate(row.tradeDate)}</div>`,
        `开盘：${this.formatValue(row.open)}&nbsp;&nbsp;&nbsp;收盘：${this.formatValue(row.close)}`,
        `最高：${this.formatValue(row.high)}&nbsp;&nbsp;&nbsp;最低：${this.formatValue(row.low)}`,
        `涨跌额：<span style="color:${color}">${this.formatValue(row.change)}</span>&nbsp;&nbsp;&nbsp;涨跌幅：<span style="color:${color}">${this.formatValue(row.pctChg)}%</span>`,
        `成交量：${this.formatValue(row.vol)} 手`,
        `成交额：${this.formatAmountWan(row.amount)} 万元`
      ]
      // 鼠标所在交易日存在均线交叉时，在悬浮框中提示金叉/死叉
      const crosses = this.crossMap[this.formatDate(row.tradeDate)] || []
      crosses.forEach(item => {
        const crossColor = item.type === 'golden' ? UP_COLOR : DOWN_COLOR
        lines.push(`<span style="color:${crossColor}">${item.text}</span>`)
      })
      // 中间副图指标数值
      if (this.subIndicatorData) {
        const index = this.dailyList.indexOf(row)
        const subTexts = this.subIndicatorData.names.map((name, idx) => {
          const arr = this.subIndicatorData.series[idx]
          return `${name}：${this.formatValue(arr ? arr[index] : null)}`
        })
        lines.push(subTexts.join('&nbsp;&nbsp;&nbsp;'))
      }
      // 副图指标金叉/死叉提示
      const subCrosses = this.subCrossMap[this.formatDate(row.tradeDate)] || []
      subCrosses.forEach(item => {
        const crossColor = item.type === 'golden' ? UP_COLOR : DOWN_COLOR
        lines.push(`<span style="color:${crossColor}">${item.text}</span>`)
      })
      return lines.join('<br/>')
    },
    // 鼠标移到K线位置时，同步更新右上角均线数值
    handleAxisPointer(event) {
      const xAxisInfo = event.axesInfo && event.axesInfo[0]
      if (!xAxisInfo) {
        return
      }
      this.updateHoverMa(xAxisInfo.value)
    },
    // 鼠标移出图表时，恢复展示最新一天的均线数据
    handleChartOut() {
      if (this.dailyList.length) {
        this.updateHoverMa(this.dailyList.length - 1)
      }
    },
    // 更新右上角均线栏为指定交易日的均线数据
    updateHoverMa(index) {
      const row = this.dailyList[index]
      if (!row) {
        this.hoverDate = ''
        this.hoverMa = { ma5: null, ma10: null, ma20: null, ma60: null }
        return
      }
      this.hoverDate = this.formatDate(row.tradeDate)
      this.hoverMa = {
        ma5: this.maValues.ma5 ? this.maValues.ma5[index] : null,
        ma10: this.maValues.ma10 ? this.maValues.ma10[index] : null,
        ma20: this.maValues.ma20 ? this.maValues.ma20[index] : null,
        ma60: this.maValues.ma60 ? this.maValues.ma60[index] : null
      }
    },
    formatMa(value) {
      return value === null || value === undefined ? '-' : value
    },
    // 成交额原始单位为千元，换算成万元展示
    formatAmountWan(amount) {
      if (amount === null || amount === undefined) {
        return '-'
      }
      return (amount / 10).toFixed(2)
    },
    handleResize() {
      if (this.chart) {
        this.chart.resize()
      }
    },
    formatDate(tradeDate) {
      if (!tradeDate) {
        return '-'
      }
      const str = String(tradeDate)
      if (str.length === 8) {
        return `${str.slice(0, 4)}-${str.slice(4, 6)}-${str.slice(6, 8)}`
      }
      return str
    },
    formatValue(value) {
      return value === null || value === undefined ? '-' : value
    },
    pctClass(value) {
      if (value === null || value === undefined) {
        return ''
      }
      if (value > 0) {
        return 'kline-up'
      }
      if (value < 0) {
        return 'kline-down'
      }
      return ''
    },
    // 返回列表：优先回退浏览器历史，直接打开本页时回落到个股基本信息列表
    goBack() {
      if (window.history.length > 1) {
        this.$router.back()
      } else {
        this.$router.push({ path: '/quantization/basedata/StockBasicList' })
      }
    }
  }
}
</script>

<style scoped>
.kline-header {
  display: flex;
  align-items: center;
  padding-bottom: 12px;
}
.kline-title {
  margin-left: 12px;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}
.kline-sub {
  margin-left: 10px;
  font-size: 13px;
  color: #909399;
}
.kline-header-right {
  margin-left: auto;
}
.kline-chart-wrap {
  position: relative;
  margin-bottom: 12px;
  background: #fff;
}
.kline-chart {
  width: 100%;
  height: 560px;
}
.kline-chart-empty {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #909399;
  font-size: 14px;
}
.kline-sub-indicator {
  position: absolute;
  top: calc(38% + 70px);
  left: 72px;
  z-index: 3;
  display: flex;
  align-items: center;
}
.kline-indicator-label {
  margin-right: 6px;
  font-size: 13px;
  color: #606266;
}
.kline-ma-bar {
  position: absolute;
  top: 4px;
  right: 24px;
  z-index: 2;
  display: flex;
  align-items: center;
  padding: 2px 10px;
  font-size: 12px;
  line-height: 22px;
  color: #606266;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 3px;
  pointer-events: none;
}
.kline-ma-date {
  margin-right: 10px;
  color: #303133;
}
.kline-ma-item {
  margin-left: 10px;
}
.kline-ma5 {
  color: #5470c6;
}
.kline-ma10 {
  color: #91cc75;
}
.kline-ma20 {
  color: #e6a23c;
}
.kline-ma60 {
  color: #ee6666;
}
.kline-up {
  color: #ef232a;
}
.kline-down {
  color: #14b143;
}
</style>
