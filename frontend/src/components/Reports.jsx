function Reports({ averageReport, programmeReport, loading }) {
  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <p className="panel-label">Analysis</p>
          <h2>System Reports</h2>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="detail-card">
          <h3>Average Scores per Student</h3>
          {loading ? (
            <p className="muted-text">Loading report...</p>
          ) : averageReport.length === 0 ? (
            <p className="empty-state">No data available for average scores.</p>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Student Name</th>
                    <th>Average (%)</th>
                  </tr>
                </thead>
                <tbody>
                  {averageReport.map((row) => (
                    <tr key={row.studentName}>
                      <td>{row.studentName}</td>
                      <td>{row.averagePercentage}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="detail-card">
          <h3>Students per Programme</h3>
          {loading ? (
            <p className="muted-text">Loading report...</p>
          ) : programmeReport.length === 0 ? (
            <p className="empty-state">No data available for programme distribution.</p>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Programme</th>
                    <th>Total Students</th>
                  </tr>
                </thead>
                <tbody>
                  {programmeReport.map((row) => (
                    <tr key={row.programme}>
                      <td>{row.programme}</td>
                      <td>{row.totalStudents}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default Reports;
