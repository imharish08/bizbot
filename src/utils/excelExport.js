import * as XLSX from 'xlsx';

export const exportToExcel = (data, filename = 'export', sheetName = 'Sheet1') => {
  if (!data || data.length === 0) {
    console.error('No data to export');
    return false;
  }

  try {
    // Create a new workbook
    const workbook = XLSX.utils.book_new();
    
    // Convert JSON array to worksheet
    const worksheet = XLSX.utils.json_to_sheet(data);
    
    // Append worksheet to workbook
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
    
    // Generate Excel file and trigger download
    XLSX.writeFile(workbook, `${filename}_${new Date().toISOString().split('T')[0]}.xlsx`);
    return true;
  } catch (error) {
    console.error('Excel Export Error:', error);
    return false;
  }
};
