On Error Resume Next
Set wmi = GetObject("winmgmts:\\.\root\cimv2")
Set wmiW = GetObject("winmgmts:\\.\root\wmi")

' Get CPU Temp (Requires Admin to be accurate)
For Each obj In wmiW.ExecQuery("SELECT * FROM MSAcpi_ThermalZoneTemperature")
    cTemp = (obj.CurrentTemperature / 10) - 273.15
Next

' Get CPU Load
For Each obj In wmi.ExecQuery("SELECT * FROM Win32_Processor")
    cLoad = obj.LoadPercentage
Next

' Get GPU Load (Win 10/11)
gLoad = 0
Set gpuQuery = wmi.ExecQuery("SELECT UtilizationPercentage FROM Win32_PerfFormattedData_GPUPerformanceCounters_GPUEngine WHERE Name LIKE '%engtype_3D%'")
For Each obj In gpuQuery
    gLoad = gLoad + obj.UtilizationPercentage
Next

' Output as a single string: Temp|CPU|GPU
WScript.Echo Round(cTemp) & "|" & cLoad & "|" & gLoad