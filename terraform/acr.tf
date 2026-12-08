resource "azurerm_container_registry" "bitedb" {
  name                = "${var.nim}acr"
  resource_group_name = azurerm_resource_group.bitedb.name
  location            = azurerm_resource_group.bitedb.location
  sku                 = "Basic"
  admin_enabled       = false
}