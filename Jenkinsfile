pipeline {
    agent any

    parameters {
        choice(name: 'TEST_SUITE', choices: ['smoke', 'regression', 'api', 'all'], description: 'Playwright suite to execute')
    }

    environment {
        OPENEMR_BASE_URL = 'https://demo.openemr.io/openemr/'
        // Configure OPENEMR_CREDENTIALS in Jenkins Credentials Manager if overriding demo defaults
    }

    stages {
        stage('Install & Typecheck') {
            steps {
                sh 'npm ci'
                sh 'npm run build:ts'
            }
        }

        stage('Install Browsers') {
            steps {
                sh 'npx playwright install --with-deps chromium'
            }
        }

        stage('Execute Playwright Suite') {
            steps {
                script {
                    if (params.TEST_SUITE == 'smoke') {
                        sh 'npm run test:smoke'
                    } else if (params.TEST_SUITE == 'regression') {
                        sh 'npm run test:regression'
                    } else if (params.TEST_SUITE == 'api') {
                        sh 'npm run test:api'
                    } else {
                        sh 'npm run test:all-projects'
                    }
                }
            }
        }
    }

    post {
        always {
            junit allowEmptyResults: true, testResults: 'test-results/junit.xml'
            archiveArtifacts artifacts: 'playwright-report/**, test-results/**', allowEmptyArchive: true
        }
    }
}
