# Copyright (c) 2025, mohamed amine souid and contributors
# For license information, please see license.txt

import frappe
from frappe.model.document import Document
from frappe import _


class Test(Document):
	def on_submit(self):
		self.db_set("statue", "Completed")

def start_working(docname):
	pass
	
