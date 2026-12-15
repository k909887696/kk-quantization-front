import Layout from '@/layout'
/**
 * constantRoutes
 * a base page that does not have permission requirements
 * all roles can be accessed
 */
const constantRoutes = [
  {
    path: '/login',
    component: () => import('@/views/login/index'),
    hidden: true
  },
  {
    path: '/404',
    component: () => import('@/views/error-page/404'),
    hidden: true
  },
  {
    path: '/401',
    component: () => import('@/views/error-page/401'),
    hidden: true
  },
  {
    path: '/',
    component: Layout,
    // redirect: '/dashboard',
    children: [{
      path: 'dashboard',
      name: 'Dashboard',
      component: () => import('@/views/table/index'),
      meta: { title: 'Dashboard', icon: 'dashboard' }
    }]
  },
  {
    path: '/quantization',
    component: Layout,
    name: 'quantization',
    meta: { title: '量化分析系统', icon: 'el-icon-data-analysis', menus: 'menu_quantization', check_permission: false },
    children: [
      {
        path: 'basedata',
        name: 'quantization_basedata',
        component: () => import('@/layout/components/MultiLevelMenu'),
        meta: { title: '基础数据', icon: 'table', menus: 'menu_quantization_basedata', check_permission: false },
        children: [
          {
            path: 'TradeCalList',
            name: 'quantization_TradeCalList',
            component: () => import('@/views/quantization/basedata/TradeCalList'),
            meta: { title: '交易日历', icon: 'table', menus: 'v_menu_select_TradeCal', check_permission: false }
          },
          {
            path: 'cn_m_list',
            name: 'quantization_basedata_cn_m_list',
            component: () => import('@/views/quantization/basedata/cn_m_list'),
            meta: { title: '人民币总量', icon: 'el-icon-date', menus: 'menu_quantization_basedata_cn_m_list', check_permission: false }
          },
          {
            path: 'StockBasicList',
            name: 'quantization_StockBasicList',
            component: () => import('@/views/quantization/basedata/StockBasicList'),
            meta: { title: '个股基本信息', icon: 'table', menus: 'v_menu_select_StockBasic', check_permission: false }
          },
          {
            path: 'DailyList',
            name: 'quantization_DailyList',
            component: () => import('@/views/quantization/basedata/DailyList'),
            meta: { title: '个股日线行情', icon: 'table', menus: 'v_menu_select_Daily', check_permission: false }
          },
          {
            // 日线行情查看页：由个股基本信息列表跳转，不在菜单中展示
            path: 'DailyKline',
            name: 'quantization_basedata_DailyKline',
            component: () => import('@/views/quantization/basedata/DailyKline'),
            hidden: true,
            meta: { title: '日线行情', icon: 'table', activeMenu: '/quantization/basedata/StockBasicList' }
          },
          {
            path: 'money_flow_list',
            name: 'quantization_money_flow_list',
            component: () => import('@/views/quantization/basedata/money_flow_list'),
            meta: { title: '个股资金流向	', icon: 'el-icon-date', menus: 'menu_quantization_money_flow_list', check_permission: false }
          },
          {
            path: 'concept_list',
            name: 'quantization_concept_list',
            component: () => import('@/views/quantization/basedata/concept_list'),
            meta: { title: '概念分类	', icon: 'el-icon-date', menus: 'menu_quantization_concept_list', check_permission: false }
          },
          {
            path: 'concept_detail_list',
            name: 'quantization_concept_detail_list',
            component: () => import('@/views/quantization/basedata/concept_detail_list'),
            meta: { title: '概念明细', icon: 'el-icon-date', menus: 'menu_quantization_concept_detail_list', check_permission: false }
          },
          {
            path: 'concept_daily_list',
            name: 'quantization_concept_daily_list',
            component: () => import('@/views/quantization/basedata/concept_daily_list'),
            meta: { title: '概念日线行情	', icon: 'el-icon-date', menus: 'menu_quantization_concept_daily_list', check_permission: false }
          },
          {
            path: 'concept_money_flow_list',
            name: 'quantization_concept_money_flow_list',
            component: () => import('@/views/quantization/basedata/concept_money_flow_list'),
            meta: { title: '概念资金流向	', icon: 'el-icon-date', menus: 'menu_quantization_concept_money_flow_list', check_permission: false }
          },
          {
            path: 'index',
            name: 'QuantizationBaseDataIndex',
            component: () => import('@/views/tree/index'),
            meta: { title: '行业分类', icon: 'el-icon-office-building', menus: 'menu_QuantizationBaseDataIndex', check_permission: false }
          },
          {
            path: 'moneyflow',
            name: 'QuantizationBaseDataMoneyFlow',
            component: () => import('@/views/tree/index'),
            meta: { title: '资金流水', icon: 'el-icon-money', menus: 'menu_QuantizationBaseDataMoneyFlow', check_permission: false }
          }
        ]
      },
      {
        path: 'systemsetting',
        name: 'QuantizationSystemSetting',
        component: () => import('@/layout/components/MultiLevelMenu'),
        meta: { title: '系统设置', icon: 'el-icon-setting', menus: 'menu_QuantizationSystemSetting', check_permission: false },
        children: [
          {
            path: 'InvokeType',
            name: 'QuantizationSystemSettingInvokeType',
            component: () => import('@/views/quantization/settings/invoke_type_list'),
            meta: { title: '调度类型', icon: 'el-icon-cloudy', menus: 'menu_QuantizationSystemSettingInvokeType', check_permission: false }
          },
          {
            path: 'CollectionPolicyList',
            name: 'QuantizationSystemSettingCollectionPolicyList',
            component: () => import('@/views/quantization/settings/collection_policy_list'),
            meta: { title: '调度策略', icon: 'el-icon-cloudy', menus: 'menu_QuantizationSystemSettingCollectionPolicyList', check_permission: false }
          },
          {
            path: 'CollectionTaskList',
            name: 'QuantizationSystemSettingCollectionPolicyList',
            component: () => import('@/views/quantization/settings/collection_task_list'),
            meta: { title: '调度任务', icon: 'el-icon-cloudy', menus: 'menu_QuantizationSystemSettingCollectionTaskList', check_permission: false }
          },
          {
            path: 'CollectionTaskHistoryList',
            name: 'QuantizationSystemSettingCollectionPolicyList',
            component: () => import('@/views/quantization/settings/collection_task_history_list'),
            meta: { title: '调度任务历史', icon: 'el-icon-cloudy', menus: 'menu_QuantizationSystemSettingCollectionTaskHistoryList', check_permission: false }
          },
          {
            path: 'SyDagFlowList',
            name: 'quantization_SyDagFlowList',
            component: () => import('@/views/quantization/settings/SyDagFlowList'),
            meta: { title: 'DAG流程', icon: 'table', menus: 'v_menu_select_SyDagFlow', check_permission: false }
          },
          {
            path: 'SyDagMainList',
            name: 'quantization_SyDagMainList',
            component: () => import('@/views/quantization/settings/SyDagMainList'),
            meta: { title: 'DAG主图', icon: 'table', menus: 'v_menu_select_SyDagMain', check_permission: false }
          },
          {
            // DAG主图编辑页：由列表页添加/编辑跳转，不在菜单中展示
            path: 'SyDagMainEdit',
            name: 'quantization_SyDagMainEdit',
            component: () => import('@/views/quantization/settings/SyDagMainEdit'),
            hidden: true,
            meta: { title: 'DAG编辑', icon: 'table', activeMenu: '/quantization/systemsetting/SyDagMainList' }
          },
          {
            path: 'SyDagNodeList',
            name: 'quantization_SyDagNodeList',
            component: () => import('@/views/quantization/settings/SyDagNodeList'),
            meta: { title: 'DAG节点', icon: 'table', menus: 'v_menu_select_SyDagNode', check_permission: false }
          },
          {
            path: 'SyDagProcessMainList',
            name: 'quantization_SyDagProcessMainList',
            component: () => import('@/views/quantization/settings/SyDagProcessMainList'),
            meta: { title: 'DAG实例', icon: 'table', menus: 'v_menu_select_SyDagProcessMain', check_permission: false }
          },
          {
            // DAG实例详情页：由列表页查看详情跳转，不在菜单中展示
            path: 'SyDagProcessMainDetail',
            name: 'quantization_SyDagProcessMainDetail',
            component: () => import('@/views/quantization/settings/SyDagProcessMainDetail'),
            hidden: true,
            meta: { title: 'DAG实例详情', icon: 'table', activeMenu: '/quantization/systemsetting/SyDagProcessMainList' }
          },
          {
            path: 'SyDagProcessFlowList',
            name: 'quantization_SyDagProcessFlowList',
            component: () => import('@/views/quantization/settings/SyDagProcessFlowList'),
            meta: { title: 'DAG实例流程', icon: 'table', menus: 'v_menu_select_SyDagProcessFlow', check_permission: false }
          },
          {
            path: 'SyDagProcessTaskList',
            name: 'quantization_SyDagProcessTaskList',
            component: () => import('@/views/quantization/settings/SyDagProcessTaskList'),
            meta: { title: 'DAG任务', icon: 'table', menus: 'v_menu_select_SyDagProcessTask', check_permission: false }
          },
          {
            path: 'SyDagProcessTaskHisList',
            name: 'quantization_SyDagProcessTaskHisList',
            component: () => import('@/views/quantization/settings/SyDagProcessTaskHisList'),
            meta: { title: 'DAG历史任务', icon: 'table', menus: 'v_menu_select_SyDagProcessTaskHis', check_permission: false }
          },
          {
            path: 'DingdingSettingList',
            name: 'quantization_DingdingSettingList',
            component: () => import('@/views/quantization/settings/DingdingSettingList'),
            meta: { title: '钉钉群机器人配置', icon: 'table', menus: 'v_menu_select_DingdingSetting', check_permission: false }
          }
        ]
      }
    ]
  },
  {
    path: '/permission',
    component: Layout,
    name: 'Permission',
    meta: { title: '权限系统', icon: 'password' },
    children: [
      {
        path: 'SyUserList',
        name: 'quantization_SyUserList',
        component: () => import('@/views/permission/SyUserList'),
        meta: { title: '用户信息', icon: 'table', menus: 'v_menu_select_SyUser', check_permission: false }
      },
      {
        path: 'authmanage',
        name: 'PermissionAuthManage',
        component: () => import('@/views/tree/index'),
        meta: { title: '授权管理', icon: 'eye-open', menus: 'menu_PermissionAuthManage', check_permission: false }
      },
      {
        path: 'objectmanage',
        name: 'PermissionObjectManage',
        component: () => import('@/views/tree/index'),
        meta: { title: '权限定义', icon: 'example', menus: 'menu_PermissionObjectManage', check_permission: false }
      },
      {
        path: 'nodemanage',
        name: 'PermissionNodeManage',
        component: () => import('@/views/tree/index'),
        meta: { title: '组织架构', icon: 'tree', menus: 'menu_PermissionNodeManage', check_permission: false }
      },
      {
        path: 'systemsetting',
        name: 'PermissionSystemSetting',
        component: () => import('@/views/tree/index'),
        meta: { title: '系统设置', icon: 'el-icon-setting', menus: 'menu_PermissionSystemSetting', check_permission: false }
      }
    ]
  },
  {
    path: '/report',
    component: Layout,
    name: 'Report',
    meta: { title: '报表系统', icon: 'el-icon-pie-chart' },
    children: [
      {
        path: 'versionnumber',
        name: 'ReportVersionNumber',
        component: () => import('@/views/meiya/report/VersionNumberList'),
        meta: { title: '版本号管理', icon: 'el-icon-monitor', menus: 'menu_ReportVersionNumber', check_permission: false }
      },
      {
        path: 'queuedatamanage',
        name: 'ReportQueueData',
        component: () => import('@/views/tree/index'),
        meta: { title: '队列数据管理', icon: 'el-icon-s-data', menus: 'menu_ReportQueueData', check_permission: false }
      }
    ]
  },
  {
    path: '/infoservice',
    component: Layout,
    name: 'Infoservice',
    meta: { title: '信息服务系统', icon: 'el-icon-message' },
    children: [
      {
        path: 'infotask',
        name: 'InfoserviceInfoTask',
        component: () => import('@/views/tree/index'),
        meta: { title: '信息任务队列', icon: 'el-icon-cloudy', menus: 'menu_InfoserviceInfoTask', check_permission: false }
      },
      {
        path: 'infotaskemail',
        name: 'InfoserviceInfoTaskEmail',
        component: () => import('@/views/tree/index'),
        meta: { title: '邮件信息任务队列', icon: 'el-icon-chat-square', menus: 'menu_InfoserviceInfoTaskEmail', check_permission: false }
      },
      {
        path: 'infotasksms',
        name: 'InfoserviceInfoTaskSms',
        component: () => import('@/views/tree/index'),
        meta: { title: '短信信息任务队列', icon: 'el-icon-mobile', menus: 'menu_InfoserviceInfoTaskSms', check_permission: false }
      }
    ]
  },
  {
    path: '/charging',
    component: Layout,
    name: 'Charging',
    alwaysShow: true,
    meta: { title: '计费系统', icon: 'el-icon-coin' },
    children: [
      {
        path: 'systask',
        name: 'ChargingSystask',
        component: () => import('@/views/tree/index'),
        meta: { title: '队列调度任务', icon: 'el-icon-cloudy', menus: 'menu_ChargingSystask', check_permission: false }
      }
    ]
  },
  {
    path: '/invoice',
    component: Layout,
    name: 'Invoice',
    meta: { title: '发票系统', icon: 'el-icon-s-ticket' },
    children: [
      {
        path: 'splitorder',
        name: 'InvoiceSplitOrder',
        component: () => import('@/views/tree/index'),
        meta: { title: '订单拆分调度队列', icon: 'el-icon-cloudy', menus: 'menu_InvoiceSplitOrder', check_permission: false }
      },
      {
        path: 'psorder',
        name: 'InvoicePsOrder',
        component: () => import('@/views/tree/index'),
        meta: { title: '配送单调度队列', icon: 'el-icon-cloudy', menus: 'menu_InvoicePsOrder', check_permission: false }
      },
      {
        path: 'imagepushdwh',
        name: 'InvoiceImagePushDwh',
        component: () => import('@/views/tree/index'),
        meta: { title: '影像推送中间表队列', icon: 'el-icon-cloudy', menus: 'menu_InvoiceImagePushDwh', check_permission: false }
      }
    ]
  },
  {
    path: '/platform',
    component: Layout,
    name: 'Platform',
    alwaysShow: true,
    meta: { title: '平台后台', icon: 'el-icon-s-platform' },
    children: [
      {
        path: 'sysfiletask',
        name: 'PlatformSysFileTask',
        component: () => import('@/views/tree/index'),
        meta: { title: '文件导出导入任务', icon: 'el-icon-cloudy', menus: 'menu_PlatformSysFileTask', check_permission: false }
      }
    ]
  },
  {
    path: '/paycenter',
    component: Layout,
    name: 'Paycenter',
    alwaysShow: true,
    meta: { title: '支付系统', icon: 'el-icon-wallet' },
    children: [
      {
        path: 'checkbill',
        name: 'PaycenterCheckBill',
        component: () => import('@/views/tree/index'),
        meta: { title: '账单生成调度', icon: 'el-icon-cloudy', menus: 'menu_PaycenterCheckBill', check_permission: false }
      }
    ]
  },
  {
    path: '/gantt-elastic',
    component: Layout,
    children: [
      {
        path: 'index',
        name: 'gantt-elastic',
        component: () => import('@/views/meiya/project_manage/project_gantt'),
        meta: { title: '项目甘特表', icon: 'el-icon-date' }
      }
    ]
  },
  {
    path: '/tools',
    component: Layout,
    name: 'Tools',
    meta: { title: '工具', icon: 'el-icon-s-tools' },
    children: [
      {
        path: 'excel',
        name: 'ToolsExcel',
        component: () => import('@/views/tools/ExcelTool'),
        meta: { title: 'Excel 预览与合并', icon: 'el-icon-document', menus: 'menu_tools_excel', check_permission: false }
      }
    ]
  },
  {
    path: 'external-link',
    component: Layout,
    children: [
      {
        path: 'https://panjiachen.github.io/vue-element-admin-site/#/',
        meta: { title: 'External Link', icon: 'link', menus: 'dddddd', check_permission: true }
      }
    ]
  },
  // 404 page must be placed at the end !!!
  { path: '*', redirect: '/404', hidden: true }
]

function filterAsyncMenus(routes) {
  const res = []
  routes.forEach(route => {
    const tmp = { ...route }
    if (tmp.meta) {
      if (tmp.meta.menus && tmp.meta.menus !== '') {
        // console.log('generateMenus-forEach:' + tmp.meta.menus)
        res.push(tmp.meta.menus)
      }
    }
    if (tmp.children) {
      const tmpmenus = filterAsyncMenus(tmp.children)
      if (tmpmenus && tmpmenus.length > 0) {
        tmpmenus.forEach(menu => {
          res.push(menu)
        })
      }
    }
  })
  return res
}

function generateMenus() {
  const res = filterAsyncMenus(constantRoutes)
  // console.log('generateMenus' + JSON.stringify(res))
  return res
}

const allmenus = generateMenus()

const rootrouters = {
  allmenus,
  constantRoutes
}

export default rootrouters
