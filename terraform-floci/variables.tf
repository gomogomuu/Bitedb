variable "nim" {
  type = string
}

variable "location" {
  type = string
}

variable "db_admin_password" {
  type      = string
  sensitive = true
  ephemeral = true
}