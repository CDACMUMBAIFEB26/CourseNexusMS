import React from 'react'

/**
 * What it does: Renders the ErrorPage React UI section or page.
 * How it works: It combines local state, props, service calls, and JSX markup so the
 * surrounding route can present this part of the CourseNexus experience.
 */
function ErrorPage() {
  return (
    <div style={{paddingTop:'50px'}}><h2 style={{color:'red'}}>Error Page...</h2></div>
  )
}

export default ErrorPage;