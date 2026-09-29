
angular.module('MetronicApp')
    .controller('DefaultDataController', ['authService', '$scope', '$location', '$http', '$rootScope', 'ngDialog', 'toaster', '$state',
        function (authService, $scope, $location, $http, $rootScope, ngDialog, toaster, $state) {

            $rootScope.email = null;
            $scope.Mydisabled = true;
            $scope.ShowAcceptButton = false;

            $scope.ReloadStates = function () {

                $state.removeall();

                $http.get('api/portal/GetPortalStates').success(function (data, status, headers, config) {
                    $rootScope.States = data;

                    customState
                        .state('Default', {
                            url: "/",
                            TreeName: 'Home',
                            controller: 'DefaultDataController',
                            templateUrl: 'UI/Modules/Default/Default.html?v=1',
                            data: { pageTitle: 'Home' },
                            resolve: {
                                deps: ['$ocLazyLoad', function ($ocLazyLoad) {
                                    return $ocLazyLoad.load([{
                                        name: 'MetronicApp',
                                        files: [
                                            'UI/Modules/Default/controllers.js?v=1'
                                        ]
                                    }]);
                                }]
                            }
                        })
                        .state('Announcment', {
                            url: "/",
                            TreeName: 'Announcment',
                            controller: 'DefaultDataController',
                            templateUrl: 'UI/Modules/Default/Announcment.html',
                            data: { pageTitle: 'Announcment' },
                            resolve: {
                                deps: ['$ocLazyLoad', function ($ocLazyLoad) {
                                    return $ocLazyLoad.load([{
                                        name: 'MetronicApp',
                                        files: [
                                            'UI/Modules/Default/controllers.js'
                                        ]
                                    }]);
                                }]
                            }
                        });


                    angular.forEach($rootScope.States, function (value) {

                        var items = [];
                        angular.forEach(value.LazyLoadFiles, function (filePath) {
                            items.push(filePath);
                        });
                        items.push(value.ControllerPath);

                        customState.state(value.StateName, {
                            cache: false,
                            TreeName: value.TreeName,
                            url: value.Url,
                            controller: value.ControllerName,
                            templateUrl: value.TemplateUrl,
                            data: { pageTitle: value.PageTitle },
                            resolve: {
                                deps: ['$ocLazyLoad', function ($ocLazyLoad) {
                                    return $ocLazyLoad.load([{
                                        name: value.ControllerName,
                                        files: items
                                    }]);
                                }]
                            },
                            onExit: [function () {
                                if (value.StateName != "Validate" && value.StateName != "AddDrop" && value.StateName != "AdvisingModules" && value.StateName != "IndAdvising") {
                                    //document.cookie = 'Block=;expires=Thu, 01 Jan 1970 00:00:01 GMT;';
                                    //document.cookie = 'Calendar=;expires=Thu, 01 Jan 1970 00:00:01 GMT;';
                                }
                            }]
                        })
                    });
                });
            };

            $scope.GetStudentData = function () {

                if ($rootScope.isImporsnate == 1) {
                    $scope.ReloadStates();
                    $rootScope.isImporsnate = 0;
                }

                $http.get('/api/DefaultData/GetStudentData').success(function (data, status, headers, config) {
                    $rootScope.defStudent = data.ReturnListObjects[0];

                }).error(function (data, status, headers, config) {

                });
            };

            $scope.GetStudentAnnouncment = function () {
                $http.get('/api/Portal/GetActiveNotification').
                    success(function (data, status, headers, config) {

                        if (data.Status == "1") {
                            $scope.ShowAcceptButton = true;
                            $scope.Notifications = data.ReturnListObjects;
                        }
                        else if (data.Status == "0") {
                            $state.go('Default');
                        }
                        else {

                        }


                    }).error(function (data, status, headers, config) {
                        toaster.pop('error', "Error", "Please Try Again Later");
                    });
            };

            $scope.AcceptAnnouncment = function () {
                $http.get('/api/Portal/InsertAnnouncmentLogger').
                    success(function (data, status, headers, config) {
                        if (data == 1) {
                            toaster.pop('success', "", "Message Accepted");
                            $state.go('Default');
                        }
                    }).error(function (data, status, headers, config) {
                        toaster.pop('error', "Error", "Please Try Again Later");
                    });
            };

            $scope.GetStudentAdvisingContactData = function () {
                $http.get('/api/Portal/GetStudentContactDetails').success(function (data, status, headers, config) {
                    if (data != null) {
                        if (data.Status == "1") {
                            $scope.StudentContactData = data.ReturnObject;
                        }
                        else if (data.Status == "-10") {
                            $state.go('Default');
                            return;
                        }

                    }
                }).error(function (data, status, headers, config) {
                    //toaster.pop('error', "Error", "Please Try Again Later");
                    if (status == 400) {

                    }
                    else {
                        toaster.pop('info', "", "Error");
                    }
                });
            };

            $scope.UpdateAdvisingContactData = function () {
                $scope.StudentContactData.Accept = 0;
                $http.post('/api/Portal/UpdateAdvisingContactData/', $scope.StudentContactData).
                    success(function (data, status, headers, config) {
                        if (data > 0) {
                            toaster.pop('success', "", "Update Done");
                            $state.go('Default');
                        }
                    });
            };

            $scope.BackFromAdvisingContact = function () {
                $state.go('Default');
            };

        }])


    .controller('homepage', ['authService', '$rootScope', '$http',
        function (authService, $rootScope, $http) {

            $rootScope.setuserLogin = function () {
                $http.get('api/login/GetLogin/').success(function (data, status, headers, config) {
                    if (data != '') {
                        $rootScope.user = data;
                    }
                });
            };

            $rootScope.LogOut = function () {
                authService.logOut();
                window.location = "https://mail.google.com/mail/u/0/?logout&hl=en";

            };

            $rootScope.GetMenu = function () {
                $http.get('api/portal/GetMenu/').success(function (data, status, headers, config) {
                    $rootScope.Menus = data;
                });
            };

        }]);




