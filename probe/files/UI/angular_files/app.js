'use strict';
var serviceBase = '/';
var app = angular.module('BasicHttpAuthExample', ['LocalStorageModule', 'ngRoute', 'ngDialog', 'chieffancypants.loadingBar', 'ui.bootstrap.modal', 'ngSanitize', 'ngTable']);

app.config(['$httpProvider', '$routeProvider', '$controllerProvider', 'ngDialogProvider', 'cfpLoadingBarProvider', function ($httpProvider,$routeProvider, $controllerProvider, ngDialogProvider, cfpLoadingBarProvider) {
    //app.registerCtrl = $controllerProvider.register;
    cfpLoadingBarProvider.includeSpinner = true;

    $routeProvider
        .when('/Groups', {
            controller: GroupController,
            templateUrl: 'UI/Modules/Groups/Groups.html'
        })
         .when('/Reports/FinalExamSchedule', {
             controller: ReportsController,
             templateUrl: 'UI/Modules/Reports/Views/FinalExamSchedule.html'
         })
         .when('/Reports/MidtermExamSchedule', {
             controller: ReportsController,
             templateUrl: 'UI/Modules/Reports/Views/MidTermExam.html'
         })
        .when('/AddDrop', {
            controller: AddDropController,
            templateUrl: 'UI/Modules/AddDrop/AddDrop.html'
        })
        .when('/Advising', {
            controller: AdvisingController,
            templateUrl: 'UI/Modules/Advising/Advising.html'
        })
        .when('/AdvisingPreview', {
            controller: AdvisingPreviewController,
            templateUrl: 'UI/Modules/AdvisingPreview/AdvisingPreview.html'
        })
        //.when('/login', {
        //    controller: LoginController,
        //    templateUrl: 'Modules/Login/Login.html'
        //})
        .when('/Transcript', {
            controller: ReportsController,
            templateUrl: 'UI/Modules/Reports/Views/Transcript.html'
        })
        .when('/ReqSheet', {
            controller: ReportsController,
            templateUrl: 'UI/Modules/Reports/Views/ReqSheet.html'
        })
        .when('/Schedule', {
            controller: ReportsController,
            templateUrl: 'UI/Modules/Reports/Views/GroupSchedule.html'
        })
        .when('/Reports/CashDepositAccept', {
            controller: ReportsController,
            templateUrl: 'UI/Modules/Reports/Views/CashDepositAccept.html'
        })
        .when('/Reports/CashDepositPrint', {
            controller: ReportsController,
            templateUrl: 'UI/Modules/Reports/Views/CashDepositPrint.html'
        })
         .when('/Reports/BusCashDepositAccept', {
             controller: ReportsController,
             templateUrl: 'UI/Modules/Reports/Views/BusCashDepositAccept.html'
         })
        .when('/Reports/BusCashDepositPrint', {
            controller: ReportsController,
            templateUrl: 'UI/Modules/Reports/Views/BusCashDepositPrint.html'
        })
          .when('/DoctorEvaluation/ChooseDoctor/:courseId', {
              controller: DoctorEvaluationController,
              templateUrl: 'UI/Modules/DoctorEvaluation/Views/ChooseDoctor.html'
          })
         .when('/DoctorEvaluation/UnEvalutedCourses', {
             controller: DoctorEvaluationController,
             templateUrl: 'UI/Modules/DoctorEvaluation/Views/UnEvalutedCourses.html'
         })
         .when('/DoctorEvaluation/Evaluate/:courseId/:instructorId', {
             controller: DoctorEvaluationController,
             templateUrl: 'UI/Modules/DoctorEvaluation/Views/Evaluate.html'
         })
         .when('/Announcment', {
             controller: 'DefaultDataController',
             templateUrl: 'UI/Modules/Default/Announcment.html'
         })
        .when('/AdvisingContact', {
            controller: 'DefaultDataController',
            templateUrl: 'UI/Modules/Default/AdvisingContact.html'
        })
         .when('/Attendance/Attendance', {
             controller: AttendanceController,
             templateUrl: 'UI/Modules/Attendance/Attendance.html'
         })
         .when('/', {
             controller: 'DefaultDataController',
             templateUrl: 'UI/Modules/Default/Default.html'
         })
        .when('/Default', {
            controller: 'DefaultDataController',
            templateUrl: 'UI/Modules/Default/Default.html'
        });


    $httpProvider.interceptors.push('authInterceptorService');
    ngDialogProvider.setDefaults({
        className: 'ngdialog-theme-default',
        showClose: false,
        closeByDocument: false,
        closeByEscape: false
    });

}])

.constant('ngAuthSettings', {
    apiServiceBaseUri: serviceBase,
    clientId: 'ngAuthApp'
})
    .run(['authService', '$rootScope', '$location', '$http', '$window', 'ngAuthSettings', function (authService, $rootScope, $location, $http, $window, ngAuthSettings) {
        $rootScope.$on('$locationChangeStart', function (event, next, current) {
            $rootScope.authCompletedCB = function (fragment) {

                $rootScope.$apply(function () {

                    if (fragment.haslocalaccount == 'False') {

                        authService.logOut();
                        alert('You are not Authorized to Login in Student Portal');
                        authService.externalAuthData = {
                            provider: fragment.provider,
                            userName: fragment.external_user_name,
                            externalAccessToken: fragment.external_access_token
                        };

                        //$location.path('/associate');

                    }
                    else {
                        //Obtain access token and redirect to orders
                        var externalData = { provider: fragment.provider, externalAccessToken: fragment.external_access_token };
                        authService.obtainAccessToken(externalData).then(function (response) {

                            $location.path('/Default');

                        },
                     function (err) {
                         $scope.message = err.error_description;
                     });
                    }

                });
            }
            authService.fillAuthData();

            if (authService.authentication == undefined || !authService.authentication.isAuth) {
                {
                
                    window.location.replace("Login.html");
                    //$location.path('/login');
                    return;
                }

                var redirectUri = location.protocol + '//' + location.host + '/authcomplete.html';

                var externalProviderUrl = ngAuthSettings.apiServiceBaseUri + "api/Account/ExternalLogin?provider=Google" 
                                                                            + "&response_type=token&client_id=" + ngAuthSettings.clientId
                                                                            + "&redirect_uri=" + redirectUri;
                window.$windowScope = $rootScope;

               window.open(externalProviderUrl, "Authenticate Account", "location=0,status=0,width=600,height=750");
            }
            else {
            }


          
            $http.get('api/login/GetLogin/').success(function (data, status, headers, config) {
                if (status == 401) {
                    alert('401');
                }
                if (data == '-1' && $location.path() !== '/login') {
                    authService.logOut();

                    $rootScope.user = data;
                    window.location.replace("UI/Modules/Login/Login.html");
                }
                else {
                    if ($location.path() != '/Announcment')
                        $http.get('/api/portal/CheckAnnocmentIsAccepted/').success(function (data, status, headers, config) {
                            if (!data) {
                                $location.path('/Announcment');
                            }



                        });
                }

            });


        })
    }])

    .filter('unique', function () {
        return function (input, key) {
            if (input == undefined)
                return;
            var unique = {};
            var uniqueList = [];
            for (var i = 0; i < input.length; i++) {
                if (typeof unique[input[i][key]] == "undefined") {
                    unique[input[i][key]] = "";
                    uniqueList.push(input[i]);
                }
            }

            return uniqueList;
        };
    })

    .filter('unique1', function () {
        return function (Courses, key) {
            if (Courses == undefined)
                return;
            var unique = {};
            var sections;
            var schedules;
            var uniqueList = [];
            for (var i = 0; i < Courses.length; i++) {
                sections = Courses[i].Sections;
                for (var j = 0; j < sections.length; j++) {
                    schedules = sections[j].SectionSchedule;
                    for (var k = 0; k < schedules.length; k++) {
                        if (typeof unique[schedules[k][key]] == "undefined") {
                            unique[schedules[k][key]] = "";
                            uniqueList.push(schedules[k]);
                        }
                    }
                }
            }

            return uniqueList;
        };
    })

    .filter('uniqueelec', function () {
        return function (Courses, key) {
            if (Courses == undefined)
                return;
            var unique = {};
            var sections;
            var schedules;
            var uniqueList = [];
            sections = Courses;
            for (var j = 0; j < sections.length; j++) {
                schedules = sections[j].SectionSchedule;
                for (var k = 0; k < schedules.length; k++) {
                    if (typeof unique[schedules[k][key]] == "undefined") {

                        unique[schedules[k][key]] = "";
                        uniqueList.push(schedules[k]);
                    }
                }
            }

            return uniqueList;
        };
    })

    .controller('Header', ['authService', '$scope', '$http', '$timeout', function (authService, $rootScope, $http, $timeout) {
        authService.fillAuthData();
        $rootScope.count = 0;
        $rootScope.ReadNotification = function (notificationId) {
            $http.post('/api/Portal/GetSelectedNotification', notificationId).success(function (response) {
                if (response.Status == "-1") {
                    $rootScope.notificationLenght = -1;
                    $rootScope.ViewNotification = false;
                    return;

                }
                if (response.ReturnListObjects.length == 0)
                {

                    $rootScope.ViewNotification = false;
                }
                $rootScope.notification = response.ReturnListObjects;
                $rootScope.ViewNotification = true;
                $rootScope.Message = response.Message;
                $rootScope.notificationLenght = $rootScope.notification.length;
                alert($rootScope.Message);
                return;
            });
        };
        $rootScope.GetStudentPortalNotification = function () {

            if (authService.authentication.isAuth) {
                $rootScope.count++;
                $http.get('/api/Portal/GetStudentPortalNotification').success(function (response) {
                    if (response.ReturnListObjects != null) {
                        $rootScope.ViewNotification = true;
                        $rootScope.notification = response.ReturnListObjects;
                        $rootScope.notificationLenght = $rootScope.notification.length;
                    }
                    else {
                        $rootScope.ViewNotification = false;
                    }
                });

                $timeout(function () { $rootScope.GetStudentPortalNotification(); }, 60000);
            }
        };
        $timeout(function () { $rootScope.GetStudentPortalNotification(); }, 60000);

    }])
;


