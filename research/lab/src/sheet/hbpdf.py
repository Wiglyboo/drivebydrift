from openpyxl import load_workbook
w=load_workbook('car-details.xlsx')
for n in w.sheetnames:
    if n not in('Hit boxes',): w[n].sheet_state='hidden'
w.active=w.sheetnames.index('Hit boxes'); w.save('/tmp/w/sheet/hbx.xlsx')
