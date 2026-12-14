pipeline {
  agent {
    // Keep the tag in lockstep with the installed @playwright/test version (package-lock.json), otherwise the image's bundled browsers won't match what the runner expects.
    docker { image 'mcr.microsoft.com/playwright:v1.65.2-noble' }
  }
  parameters {
    // To fan out, run one build per shard (e.g. SHARD_TOTAL=4 with SHARD_INDEX=1..4).
    string(name: 'SHARD_INDEX', defaultValue: '1', description: 'This build\'s shard (1-based)')
    string(name: 'SHARD_TOTAL', defaultValue: '1', description: 'Total number of shards')
  }
  environment {
    CI = 'true'
    // config/env.ts validates these at import time: a missing one fails the run.
    BASE_URL = credentials('shopflow-base-url')
    SHOPFLOW_PASSWORD = credentials('shopflow-password')
    // API tests are off until API_BASE_URL, API_AUTH_USERNAME and API_AUTH_PASSWORD are added here.
  }
  options {
    timestamps()
  }
  stages {
    stage('Install') {
      steps { sh 'npm ci' }
    }
    stage('Static checks') {
      parallel {
        stage('Lint') { steps { sh 'npm run lint' } }
        stage('Typecheck') { steps { sh 'npm run typecheck' } }
        stage('Format') { steps { sh 'npm run format:check' } }
      }
    }
    stage('Test') {
      steps {
        sh "npx playwright test --shard=${params.SHARD_INDEX}/${params.SHARD_TOTAL}"
      }
    }
  }
  post {
    always {
      junit allowEmptyResults: true, testResults: 'reports/junit-results.xml'
      archiveArtifacts artifacts: 'playwright-report/**, test-results/**', allowEmptyArchive: true
    }
  }
}
