resource "azurerm_mysql_flexible_server" "bitedb" {
  name                = "${var.nim}-db"
  resource_group_name = azurerm_resource_group.bitedb.name
  location            = azurerm_resource_group.bitedb.location

  version                           = "8.0.21"
  sku_name                          = "B_Standard_B1ms"
  administrator_login               = "bitedbadmin"
  administrator_password_wo         = var.db_admin_password
  administrator_password_wo_version = 1
  public_network_access             = "Disabled"
}

resource "azurerm_mysql_flexible_database" "bitedb" {
  name                = "bitedb"
  resource_group_name = azurerm_resource_group.bitedb.name
  server_name         = azurerm_mysql_flexible_server.bitedb.name
  charset             = "utf8mb4"
  collation           = "utf8mb4_unicode_ci"
}

resource "azurerm_private_endpoint" "mysql" {
  name                = "${var.nim}-db-pe"
  resource_group_name = azurerm_resource_group.bitedb.name
  location            = azurerm_resource_group.bitedb.location
  subnet_id           = azurerm_subnet.database_endpoint.id

  private_service_connection {
    name                           = "mysql-connection"
    private_connection_resource_id = azurerm_mysql_flexible_server.bitedb.id
    subresource_names              = ["mysqlServer"]
    is_manual_connection           = false
  }

  private_dns_zone_group {
    name                 = "mysql-dns"
    private_dns_zone_ids = [azurerm_private_dns_zone.mysql.id]
  }
}