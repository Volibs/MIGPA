'use strict';

var serviceBase = '/';
var MetronicApp = angular.module('MetronicApp',
    ['LocalStorageModule', 'ui.router', 'ngDialog', 'ui.bootstrap.modal', 'ngSanitize', 'ngTable', 'toaster', 'ngAnimate', 'ngMessages', 'ngFileUpload',
        'chieffancypants.loadingBar', 'oc.lazyLoad']);/* Configure ocLazyLoader(refer: https://github.com/ocombe/ocLazyLoad) */

angular.module('MetronicApp').config(['$ocLazyLoadProvider', function ($ocLazyLoadProvider) {
    $ocLazyLoadProvider.config({
        // global configs go here
    });
}]);


angular.module('MetronicApp').config(['$controllerProvider', function ($controllerProvider) {
    $controllerProvider.allowGlobals();
}]);


angular.module('MetronicApp').factory('settings', ['$rootScope', function ($rootScope) {

    var settings = {
        layout: {
            pageSidebarClosed: false, // sidebar menu state
            pageContentWhite: true, // set page content layout
            pageBodySolid: false, // solid body color state
            pageAutoScrollOnLoad: 1000 // auto scroll to top on page load
        },
        assetsPath: 'assets',
        globalPath: 'assets/global',
        layoutPath: 'assets/layouts/layout',
    };

    $rootScope.settings = settings;

    return settings;
}]);


MetronicApp.controller('AppController', ['$scope', '$rootScope', 'toaster', function ($scope, $rootScope, toaster) {
    $scope.pop = function () {
        toaster.pop('info', "title", "text");
    };
    $scope.$on('$viewContentLoaded', function () {

    });
}]);


MetronicApp.service('pdfService', function () {
    this.downloadfile = function (blob, filename) {
        {

            var octetStreamMime = 'application/octet-stream';
            var success = false;

            // Get the headers
            //  headers = headers();

            // Get the filename from the x-filename header or default to "download.bin"
            var filename = filename;

            // Determine the content type from the header or default to "application/octet-stream"
            var contentType = 'application/pdf';

            try {
                // Try using msSaveBlob if supported
                console.log("Trying saveBlob method ...");

                if (navigator.msSaveBlob)
                    navigator.msSaveBlob(blob, filename);
                else {
                    // Try using other saveBlob implementations, if available
                    var saveBlob = navigator.webkitSaveBlob || navigator.mozSaveBlob || navigator.saveBlob;
                    if (saveBlob === undefined) throw "Not supported";
                    saveBlob(blob, filename);
                }
                console.log("saveBlob succeeded");
                success = true;
            } catch (ex) {
                console.log("saveBlob method failed with the following exception:");
                console.log(ex);
            }

            if (!success) {
                // Get the blob url creator
                var urlCreator = window.URL || window.webkitURL || window.mozURL || window.msURL;
                if (urlCreator) {
                    // Try to use a download link
                    var link = document.createElement('a');
                    if ('download' in link) {
                        // Try to simulate a click
                        try {
                            // Prepare a blob URL
                            console.log("Trying download link method with simulated click ...");
                            // var blob = new Blob([data], { type: contentType });
                            var url = urlCreator.createObjectURL(blob);
                            link.setAttribute('href', url);

                            // Set the download attribute (Supported in Chrome 14+ / Firefox 20+)
                            link.setAttribute("download", filename);

                            // Simulate clicking the download link
                            var event = document.createEvent('MouseEvents');
                            event.initMouseEvent('click', true, true, window, 1, 0, 0, 0, 0, false, false, false, false, 0, null);
                            link.dispatchEvent(event);
                            console.log("Download link method with simulated click succeeded");
                            success = true;

                        } catch (ex) {
                            console.log("Download link method with simulated click failed with the following exception:");
                            console.log(ex);
                        }
                    }

                    if (!success) {
                        // Fallback to window.location method
                        try {
                            // Prepare a blob URL
                            // Use application/octet-stream when using window.location to force download
                            console.log("Trying download link method with window.location ...");
                            //var blob = new Blob([data], { type: octetStreamMime });
                            var url = urlCreator.createObjectURL(blob);
                            window.location = url;
                            console.log("Download link method with window.location succeeded");
                            success = true;
                        } catch (ex) {
                            console.log("Download link method with window.location failed with the following exception:");
                            console.log(ex);
                        }
                    }

                }
            }

            if (!success) {
                // Fallback to window.open method
                console.log("No methods worked for saving the arraybuffer, using last resort window.open");
                // window.open(httpPath, '_blank', '');
            }
        }
    }
});


MetronicApp.controller('HeaderController', ['authService', '$scope', '$http', '$timeout', 'toaster', function (authService, $rootScope, $http, $timeout, toaster) {
    authService.fillAuthData();
    //$rootScope.count = 0;
    //$rootScope.ReadNotification = function (notificationId) {
    //    $http.post('/api/Portal/GetSelectedNotification', notificationId).success(function (response) {
    //        if (response.Status == "-1") {
    //            $rootScope.notificationLenght = -1;
    //            $rootScope.ViewNotification = false;
    //            return;
    //        }
    //        if (response != null && response.ReturnListObjects.length == 0) {

    //            $rootScope.ViewNotification = false;
    //        }
    //        $rootScope.notification = response.ReturnListObjects;
    //        $rootScope.ViewNotification = true;
    //        $rootScope.Message = response.Message;
    //        $rootScope.notificationLenght = $rootScope.notification.length;
    //        toaster.pop('info', "title", $rootScope.Message);
    //        return;
    //    });
    //};

    //$rootScope.GetStudentPortalNotification = function () {

    //    if (authService.authentication.isAuth) {
    //        $rootScope.count++;
    //        $http.get('/api/Portal/GetStudentPortalNotification', { ignoreLoadingBar: true }).success(function (response) {

    //            if (response != null && response.ReturnListObjects != null) {
    //                $rootScope.ViewNotification = true;
    //                $rootScope.notification = response.ReturnListObjects;
    //                $rootScope.notificationLenght = $rootScope.notification.length;
    //            }
    //            else {
    //                $rootScope.ViewNotification = false;
    //            }
    //        });

    //        $timeout(function () {
    //            // $rootScope.isLoading = false;
    //            $rootScope.GetStudentPortalNotification();
    //        }, 600000);
    //    }
    //};

    //$timeout(function () { $rootScope.GetStudentPortalNotification(); }, 600000);

    $rootScope.$on('$includeContentLoaded', function () {
        Layout.initHeader(); // init header
    });
}]);


MetronicApp.controller('SidebarController', ['$scope', function ($scope) {
    $scope.$on('$includeContentLoaded', function () {
        Layout.initSidebar(); // init sidebar
    });
}]);


MetronicApp.controller('QuickSidebarController', ['$scope', function ($scope) {
    $scope.$on('$includeContentLoaded', function () {
        setTimeout(function () {
            QuickSidebar.init(); // init quick sidebar        
        }, 2000)
    });
}]);


MetronicApp.controller('ThemePanelController', ['$scope', function ($scope) {
    $scope.$on('$includeContentLoaded', function () {
        Demo.init(); // init theme panel
    });
}]);


MetronicApp.controller('FooterController', ['$scope', function ($scope) {
    $scope.$on('$includeContentLoaded', function () {
        Layout.initFooter(); // init footer
    });
}]);


var customState;
MetronicApp.config(['$stateProvider', 'ngDialogProvider', '$httpProvider', '$urlRouterProvider', function ($stateProvider, ngDialogProvider, $httpProvider, $urlRouterProvider) {

    $urlRouterProvider.otherwise("/");

    $stateProvider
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

    customState = $stateProvider;

    $httpProvider.interceptors.push('authInterceptorService');

    ngDialogProvider.setDefaults({
        className: 'ngdialog-theme-default',
        showClose: false,
        closeByDocument: false,
        closeByEscape: false
    });

}]);


angular.module('MetronicApp').run(["$rootScope", "settings", "$state", function ($rootScope, settings, $state) {
    $rootScope.$state = $state;
    $rootScope.$settings = settings;
}]).constant('ngAuthSettings', { apiServiceBaseUri: serviceBase, clientId: 'ngAuthApp' }).
    run(['authService', '$rootScope', '$location', '$http', '$window', 'ngAuthSettings', 'toaster', function (authService, $rootScope, $location, $http, $window, ngAuthSettings, toaster) {

        // Get States
        $http.get('api/portal/GetPortalStates').success(function (data, status, headers, config) {

            $rootScope.States = data;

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

        $rootScope.$on('$locationChangeStart', function (event, next, current) {
            $rootScope.authCompletedCB = function (fragment) {
                $rootScope.$apply(function () {

                    if (fragment.haslocalaccount == 'False') {

                        authService.logOut();
                        toaster.pop('error', "Error", "You are not Authorized to Login in Student Portal");
                        authService.externalAuthData = {
                            provider: fragment.provider,
                            userName: fragment.external_user_name,
                            externalAccessToken: fragment.external_access_token
                        };
                    }
                    else {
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
                    // Kareem
                    window.location.replace("Login.html");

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


    .filter('trustAsHtml', function ($sce) {
        return $sce.trustAsHtml;
    });

