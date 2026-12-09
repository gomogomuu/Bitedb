variable "aks_vm_size" {
  type = string
}

data "azurerm_client_config" "current" {}

resource "azurerm_user_assigned_identity" "aks" {
  name                = "${var.nim}-aks-identity"
  location            = azurerm_resource_group.bitedb.location
  resource_group_name = azurerm_resource_group.bitedb.name
}

resource "azurerm_role_assignment" "aks_subnet" {
  scope                = azurerm_subnet.aks.id
  role_definition_name = "Network Contributor"
  principal_id         = azurerm_user_assigned_identity.aks.principal_id
}

resource "azurerm_kubernetes_cluster" "bitedb" {
  name                = "${var.nim}-aks"
  location            = azurerm_resource_group.bitedb.location
  resource_group_name = azurerm_resource_group.bitedb.name
  dns_prefix          = "bitedb-${var.nim}"
  sku_tier            = "Free"

  default_node_pool {
    name           = "system"
    node_count     = 2
    vm_size        = var.aks_vm_size
    zones          = ["2", "3"]
    vnet_subnet_id = azurerm_subnet.aks.id
  }

  identity {
    type         = "UserAssigned"
    identity_ids = [azurerm_user_assigned_identity.aks.id]
  }

  azure_active_directory_role_based_access_control {
    tenant_id          = data.azurerm_client_config.current.tenant_id
    azure_rbac_enabled = true
  }

  network_profile {
    network_plugin      = "azure"
    network_plugin_mode = "overlay"
    pod_cidr            = "10.244.0.0/16"
    service_cidr        = "10.21.0.0/24"
    dns_service_ip      = "10.21.0.10"
  }

  depends_on = [azurerm_role_assignment.aks_subnet]
}

resource "azurerm_role_assignment" "aks_acr_pull" {
  scope                = azurerm_container_registry.bitedb.id
  role_definition_name = "AcrPull"
  principal_id         = azurerm_kubernetes_cluster.bitedb.kubelet_identity[0].object_id
}