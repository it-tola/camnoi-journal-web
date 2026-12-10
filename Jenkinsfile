pipeline{
    
    agent any

    stages{
        stage("Install Dxependencies"){
            steps{
                sh 'npm ci'
            }
        }

        stage("Lint & Test") {
            steps {
                sh 'npm run lint'
            }
        }
        stage("Build") {
            steps {
                sh 'npm run build'
            }
        }
    }

    post{
        success{
            echo "Build successed!"
        }
        failure{
            echo "Build failed!"
        }
    }
}