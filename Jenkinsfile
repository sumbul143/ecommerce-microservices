pipeline {
    agent any

    tools {
        jdk 'JDK-17'
        maven 'Maven-3'
        nodejs 'Node-20'
    }

    environment {
        // AWS & Docker
        AWS_REGION         = credentials('aws-region')
        AWS_ACCOUNT_ID     = credentials('aws-account-id')
        ECR_REGISTRY       = "${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com"
        EKS_CLUSTER        = credentials('eks-cluster-name')
        NAMESPACE           = 'ecommerce'
        IMAGE_TAG           = "${env.GIT_COMMIT?.take(8) ?: 'latest'}"

        // SonarQube
        SONAR_HOST_URL     = 'https://sonarcloud.io'
        SONAR_ORG          = 'nashtech-garage'

        // Service list
        JAVA_SERVICES = 'api-gateway,discovery-service,user-service,product-service,order-service,payment-service,inventory-service,shipping-service,notification-service,rating-service,search-service,promotion-service,tax-service,favourite-service,media-service'
    }

    options {
        buildDiscarder(logRotator(numToKeepStr: '10'))
        timestamps()
        timeout(time: 60, unit: 'MINUTES')
        disableConcurrentBuilds()
        skipDefaultCheckout()
    }

    parameters {
        booleanParam(name: 'SKIP_TESTS',        defaultValue: false, description: 'Skip unit tests')
        booleanParam(name: 'SKIP_SONAR',         defaultValue: false, description: 'Skip SonarQube analysis')
        booleanParam(name: 'DEPLOY_TO_EKS',      defaultValue: false, description: 'Deploy to EKS after build (main branch only)')
        booleanParam(name: 'SKIP_DOCKER_BUILD',   defaultValue: false, description: 'Skip Docker image build & push')
    }

    stages {

        // ─────────────────────────────────────────────
        // STAGE 1: CHECKOUT
        // ─────────────────────────────────────────────
        stage('Checkout') {
            steps {
                checkout scm
                script {
                    env.GIT_BRANCH_NAME = env.GIT_BRANCH?.replaceAll('origin/', '') ?: 'unknown'
                    echo "Branch: ${env.GIT_BRANCH_NAME}, Commit: ${env.GIT_COMMIT}"
                }
            }
        }

        // ─────────────────────────────────────────────
        // STAGE 2: BUILD JAVA SERVICES
        // ─────────────────────────────────────────────
        stage('Build Java') {
            steps {
                sh 'mvn clean package -DskipTests --no-transfer-progress --batch-mode'
            }
        }

        // ─────────────────────────────────────────────
        // STAGE 3: UNIT TESTS + JACOCO
        // ─────────────────────────────────────────────
        stage('Unit Tests') {
            when {
                expression { return !params.SKIP_TESTS }
            }
            steps {
                sh 'mvn test --no-transfer-progress --batch-mode'
            }
            post {
                always {
                    junit allowEmptyResults: true, testResults: '**/target/surefire-reports/*.xml'
                    jacoco(
                        execPattern:      '**/target/jacoco.exec',
                        classPattern:     '**/target/classes',
                        sourcePattern:    '**/src/main/java',
                        exclusionPattern: '**/config/**,**/exception/**,**/constants/**,**/*Application.class'
                    )
                }
            }
        }

        // ─────────────────────────────────────────────
        // STAGE 4: INTEGRATION TESTS
        // ─────────────────────────────────────────────
        stage('Integration Tests') {
            when {
                allOf {
                    expression { return !params.SKIP_TESTS }
                    anyOf {
                        branch 'main'
                        branch 'master'
                        branch 'develop'
                    }
                }
            }
            steps {
                sh 'mvn verify -DskipUnitTests --no-transfer-progress --batch-mode'
            }
            post {
                always {
                    junit allowEmptyResults: true, testResults: '**/target/failsafe-reports/*.xml'
                }
            }
        }

        // ─────────────────────────────────────────────
        // STAGE 5: SONARQUBE ANALYSIS
        // ─────────────────────────────────────────────
        stage('SonarQube Analysis') {
            when {
                expression { return !params.SKIP_SONAR }
            }
            steps {
                withSonarQubeEnv('SonarCloud') {
                    sh """
                        mvn sonar:sonar \
                            -Dsonar.organization=${SONAR_ORG} \
                            -Dsonar.host.url=${SONAR_HOST_URL} \
                            --no-transfer-progress --batch-mode
                    """
                }
            }
        }

        // ─────────────────────────────────────────────
        // STAGE 6: QUALITY GATE
        // ─────────────────────────────────────────────
        stage('Quality Gate') {
            when {
                expression { return !params.SKIP_SONAR }
            }
            steps {
                timeout(time: 5, unit: 'MINUTES') {
                    waitForQualityGate abortPipeline: true
                }
            }
        }

        // ─────────────────────────────────────────────
        // STAGE 7: BUILD FRONTEND
        // ─────────────────────────────────────────────
        stage('Build Frontend') {
            steps {
                dir('frontend') {
                    sh '''
                        npm ci
                        npm run lint --if-present
                        npm run build
                    '''
                }
            }
        }

        // ─────────────────────────────────────────────
        // STAGE 8: DOCKER BUILD & PUSH TO ECR
        // ─────────────────────────────────────────────
        stage('Docker Build & Push') {
            when {
                allOf {
                    expression { return !params.SKIP_DOCKER_BUILD }
                    anyOf {
                        branch 'main'
                        branch 'master'
                    }
                }
            }
            steps {
                script {
                    // Login to ECR
                    sh "aws ecr get-login-password --region ${AWS_REGION} | docker login --username AWS --password-stdin ${ECR_REGISTRY}"

                    def services = JAVA_SERVICES.split(',')
                    def parallelStages = [:]

                    // Java services
                    for (svc in services) {
                        def serviceName = svc.trim()
                        parallelStages["${serviceName}"] = {
                            sh """
                                aws ecr describe-repositories --repository-names ecommerce/${serviceName} --region ${AWS_REGION} 2>/dev/null || \
                                aws ecr create-repository --repository-name ecommerce/${serviceName} --image-scanning-configuration scanOnPush=true --region ${AWS_REGION}

                                docker build \
                                    -f ${serviceName}/Dockerfile \
                                    -t ${ECR_REGISTRY}/ecommerce/${serviceName}:${IMAGE_TAG} \
                                    -t ${ECR_REGISTRY}/ecommerce/${serviceName}:latest \
                                    ${serviceName}/

                                docker push ${ECR_REGISTRY}/ecommerce/${serviceName}:${IMAGE_TAG}
                                docker push ${ECR_REGISTRY}/ecommerce/${serviceName}:latest
                            """
                        }
                    }

                    // Frontend
                    parallelStages['frontend'] = {
                        sh """
                            aws ecr describe-repositories --repository-names ecommerce/frontend --region ${AWS_REGION} 2>/dev/null || \
                            aws ecr create-repository --repository-name ecommerce/frontend --image-scanning-configuration scanOnPush=true --region ${AWS_REGION}

                            docker build \
                                -f frontend/Dockerfile \
                                -t ${ECR_REGISTRY}/ecommerce/frontend:${IMAGE_TAG} \
                                -t ${ECR_REGISTRY}/ecommerce/frontend:latest \
                                frontend/

                            docker push ${ECR_REGISTRY}/ecommerce/frontend:${IMAGE_TAG}
                            docker push ${ECR_REGISTRY}/ecommerce/frontend:latest
                        """
                    }

                    parallel parallelStages
                }
            }
            post {
                always {
                    sh 'docker system prune -f || true'
                }
            }
        }

        // ─────────────────────────────────────────────
        // STAGE 9: DEPLOY TO EKS
        // ─────────────────────────────────────────────
        stage('Deploy to EKS') {
            when {
                allOf {
                    expression { return params.DEPLOY_TO_EKS }
                    expression { return !params.SKIP_DOCKER_BUILD }
                    anyOf {
                        branch 'main'
                        branch 'master'
                    }
                }
            }
            steps {
                script {
                    sh "aws eks update-kubeconfig --name ${EKS_CLUSTER} --region ${AWS_REGION}"

                    // Apply namespace and config
                    sh '''
                        kubectl apply -f k8s/namespace.yaml
                        kubectl apply -f k8s/configmap.yaml
                    '''

                    // Create/update secrets
                    withCredentials([
                        string(credentialsId: 'jwt-secret',    variable: 'JWT_SECRET'),
                        string(credentialsId: 'db-password',   variable: 'DB_PASSWORD'),
                        string(credentialsId: 'mail-username', variable: 'MAIL_USERNAME'),
                        string(credentialsId: 'mail-password', variable: 'MAIL_PASSWORD')
                    ]) {
                        sh """
                            kubectl create secret generic ecommerce-secrets \
                                --namespace=${NAMESPACE} \
                                --from-literal=JWT_SECRET="\${JWT_SECRET}" \
                                --from-literal=DB_PASSWORD="\${DB_PASSWORD}" \
                                --from-literal=MAIL_USERNAME="\${MAIL_USERNAME}" \
                                --from-literal=MAIL_PASSWORD="\${MAIL_PASSWORD}" \
                                --dry-run=client -o yaml | kubectl apply -f -
                        """
                    }

                    // Deploy service manifests with envsubst
                    sh """
                        export ECR_REGISTRY=${ECR_REGISTRY}
                        export IMAGE_TAG=${IMAGE_TAG}
                        for f in k8s/services/*.yaml; do
                            envsubst < "\$f" | kubectl apply -f -
                        done
                    """

                    // Deploy ingress and HPA
                    sh '''
                        kubectl apply -f k8s/ingress.yaml
                        kubectl apply -f k8s/hpa.yaml
                    '''

                    // Verify rollouts
                    def allServices = JAVA_SERVICES.split(',').collect { it.trim() } + ['frontend']
                    for (svc in allServices) {
                        sh """
                            echo "Waiting for ${svc} rollout..."
                            kubectl rollout status deployment/${svc} \
                                --namespace=${NAMESPACE} \
                                --timeout=300s || echo "WARNING: ${svc} rollout not complete"
                        """
                    }
                }
            }
            post {
                success {
                    sh """
                        echo '=== Deployment Summary ==='
                        echo "Image Tag: ${IMAGE_TAG}"
                        echo "Cluster:   ${EKS_CLUSTER}"
                        echo "Region:    ${AWS_REGION}"
                        kubectl get deployments -n ${NAMESPACE} -o wide
                        kubectl get pods -n ${NAMESPACE}
                        kubectl get services -n ${NAMESPACE}
                        kubectl get ingress -n ${NAMESPACE}
                    """
                }
            }
        }
    }

    // ─────────────────────────────────────────────
    // POST ACTIONS
    // ─────────────────────────────────────────────
    post {
        success {
            echo "Pipeline completed successfully for branch: ${env.GIT_BRANCH_NAME}"
        }
        failure {
            echo "Pipeline FAILED for branch: ${env.GIT_BRANCH_NAME}, commit: ${env.GIT_COMMIT}"
            // Uncomment to enable email notifications:
            // mail to: 'team@example.com',
            //      subject: "FAILED: ${env.JOB_NAME} #${env.BUILD_NUMBER}",
            //      body: "Build URL: ${env.BUILD_URL}"
        }
        always {
            cleanWs()
        }
    }
}
