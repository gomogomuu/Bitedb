output "acr_login_server" {
  value = azurerm_container_registry.bitedb.login_server
}

output "mysql_hostname" {
  value = azurerm_mysql_flexible_server.bitedb.fqdn
}

output "aks_cluster_name" {
  value = azurerm_kubernetes_cluster.bitedb.name
}