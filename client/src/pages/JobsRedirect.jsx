import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { jobApi } from '../services/JobApi'

// the jobs link opens the newest job or the post a job form when there are none
export function JobsRedirect() {
  const [target, setTarget] = useState(null)

  useEffect(() => {
    jobApi
      .listMine()
      .then((jobs) => setTarget(jobs.length > 0 ? `/jobs/${jobs[0].id}/edit` : '/jobs/new'))
      .catch(() => setTarget('/jobs/new'))
  }, [])

  return target ? <Navigate to={target} replace /> : null
}
