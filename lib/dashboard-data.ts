export function getDashboardData(tenantId: string) {
  const leads = JSON.parse(localStorage.getItem("erp_leads") || "[]")
  const deals = JSON.parse(localStorage.getItem("erp_deals") || "[]")
  const invoices = JSON.parse(localStorage.getItem("erp_invoices") || "[]")
  const orders = JSON.parse(localStorage.getItem("erp_orders") || "[]")

  const tenantLeads = leads.filter((l: any) => l.tenantId === tenantId)
  const tenantDeals = deals.filter((d: any) => d.tenantId === tenantId)
  const tenantInvoices = invoices.filter((i: any) => i.tenantId === tenantId)
  const tenantOrders = orders.filter((o: any) => o.tenantId === tenantId)

  const totalRevenue = tenantInvoices.reduce((sum: number, inv: any) => sum + (inv.total || inv.amount || 0), 0)
  const totalOrders = tenantOrders.length
  const activeLeads = tenantLeads.filter((l: any) => l.status === "new" || l.status === "contacted").length
  const conversionRate = tenantLeads.length > 0 ? Math.round((tenantDeals.length / tenantLeads.length) * 100) : 0

  const monthlyRevenue = Array.from({length: 12}, (_, i) => {
    const month = new Date()
    month.setMonth(month.getMonth() - (11 - i))
    const monthInvoices = tenantInvoices.filter((inv: any) => {
      const invDate = new Date(inv.createdAt || Date.now())
      return invDate.getMonth() === month.getMonth() && invDate.getFullYear() === month.getFullYear()
    })
    return {
      month: month.toLocaleDateString('en-US', { month: 'short' }),
      revenue: monthInvoices.reduce((sum: number, inv: any) => sum + (inv.total || inv.amount || 0), 0)
    }
  })

  const leadSources = tenantLeads.reduce((acc: any, lead: any) => {
    acc[lead.source || 'Unknown'] = (acc[lead.source || 'Unknown'] || 0) + 1
    return acc
  }, {})

  const topProducts = tenantOrders.reduce((acc: any, order: any) => {
    (order.items || []).forEach((item: any) => {
      acc[item.name || 'Unknown'] = (acc[item.name || 'Unknown'] || 0) + (item.quantity || 1)
    })
    return acc
  }, {})

  return {
    metrics: {
      totalRevenue,
      totalOrders,
      activeLeads,
      conversionRate
    },
    charts: {
      monthlyRevenue,
      leadSources: Object.entries(leadSources).map(([source, count]) => ({ source, count })),
      topProducts: Object.entries(topProducts).slice(0, 5).map(([product, sales]) => ({ product, sales }))
    }
  }
}