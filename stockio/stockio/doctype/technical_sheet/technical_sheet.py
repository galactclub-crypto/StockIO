# Copyright (c) 2025, mohamed amine souid and contributors
# For license information, please see license.txt

import frappe
from frappe.model.document import Document
from frappe.utils import flt, now_datetime


class TechnicalSheet(Document):
	def before_save(self):
		self.workflow_state == "Accepted"
	def before_submit(self):
		self.workflow_state == "Completed"
	def validate(self):
		self.calculate_parts_pu_ht()
		self.calculate_services_price_ht()
		self.calculate_total_ttc()
		self.handle_workflow_state_change()
	
	def handle_workflow_state_change(self):
		"""Handle workflow state transitions and set dates"""
		# Check if workflow_state changed
		if self.has_value_changed("workflow_state"):
			new_state = self.workflow_state
			
			# Draft → In Progress (technician starts working)
			if new_state == "In Progress":
				if not self.assigned_to:
					frappe.throw("Please assign a technician before starting work")
			
			# In Progress → Completed
			elif new_state == "Completed":
				self.completion_date = now_datetime()
				# Validate that at least one part or service is added
				if not self.parts_needed and not self.services_needed:
					frappe.throw("Please add at least one part or service before completing")
	
	def calculate_parts_pu_ht(self):
		"""Calculate PU HT for each part based on PU TTC and TVA"""
		for part in self.parts_needed:
			if part.pu_ttc and part.tva:
				tva_rate = flt(part.tva) / 100
				part.pu_ht = flt(part.pu_ttc) / (1 + tva_rate)
	
	def calculate_services_price_ht(self):
		"""Calculate Price HT for each service based on Price TTC and TVA"""
		for service in self.services_needed:
			if service.price and service.tva:
				tva_rate = flt(service.tva) / 100
				service.price_ht = flt(service.price) / (1 + tva_rate)
	
	def calculate_total_ttc(self):
		"""Calculate Total TTC from all parts and services"""
		total_ttc = 0
		
		# Calculate from Parts Needed
		for part in self.parts_needed:
			if part.pu_ttc and part.qte:
				line_total = flt(part.pu_ttc) * flt(part.qte)
				# Apply discount if present
				if part.remise and flt(part.remise) > 0:
					line_total = line_total * (1 - flt(part.remise) / 100)
				total_ttc += line_total
		
		# Calculate from Services Needed
		for service in self.services_needed:
			if service.price:
				line_total = flt(service.price)
				# Apply discount if present
				if service.remise and flt(service.remise) > 0:
					line_total = line_total * (1 - flt(service.remise) / 100)
				total_ttc += line_total
		
		self.total_ttc = flt(total_ttc, 3)
	
	def before_save(self):
			"""
			Backend logic to mirror the front-end behavior.
			If the user sets 'workflow_state' to 'In Progress', we validate it.
			"""
			if self.workflow_state == "In Progress":
				# Optionally ensure only certain roles can do this
				if not frappe.has_permission(self.doctype, ptype='write'):
					frappe.throw(_("You don't have permission to start work."))
	
	def on_submit(self):
			self.workflow_state = "Completed"
			frappe.msgprint(f"Email will be sent to {self.client}")
				

	
