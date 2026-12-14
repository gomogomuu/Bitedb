resource "azurerm_resource_group" "bitedb" {
  name     = "${var.nim}-rg"
  location = var.location
}

resource "azurerm_virtual_network" "bitedb" {
  name                = "${var.nim}-vnet"
  location            = azurerm_resource_group.bitedb.location
  resource_group_name = azurerm_resource_group.bitedb.name
  address_space       = ["10.20.0.0/16"]
}

resource "azurerm_subnet" "aks" {
  name                 = "aks-subnet"
  resource_group_name  = azurerm_resource_group.bitedb.name
  virtual_network_name = azurerm_virtual_network.bitedb.name
  address_prefixes     = ["10.20.1.0/24"]
}

resource "azurerm_subnet" "database_endpoint" {
  name                 = "db-pe-subnet"
  resource_group_name  = azurerm_resource_group.bitedb.name
  virtual_network_name = azurerm_virtual_network.bitedb.name
  address_prefixes     = ["10.20.2.0/24"]
}