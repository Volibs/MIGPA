'use strict';
MetronicApp.factory('authInterceptorService', ['$q', '$injector', '$location', 'localStorageService', '$rootScope',
    function ($q, $injector, $location, localStorageService, $rootScope) {

        var authInterceptorServiceFactory = {};

        var _request = function (config) {

            config.headers = config.headers || {};
            if (config.method == 'GET') {
                if (config.url.indexOf('/api/') != -1) {
                    var separator = config.url.indexOf('?') === -1 ? '?' : '&';
                    config.url = config.url + separator + 'noCache=' + new Date().getTime();
                }
            }
            var authData = localStorageService.get('authorizationData');
            if (authData) {
                config.headers.Authorization = 'Bearer ' + authData.token;
            }

            return config;
        }

        var _responseError = function (rejection) {
            if (rejection.status === 401) {
                var authService = $injector.get('authService');
                var authData = localStorageService.get('authorizationData');


                authService.logOut();
                $location.path('/login');
            }

            if (rejection.status === 404) {
                var authService = $injector.get('authService');
                var authData = localStorageService.get('authorizationData');


                authService.logOut();
                $location.path('/login');
            }

            if (rejection.status === 400) {
                if (rejection.headers('urlto') != undefined) {
                    if ($location.path != rejection.headers('urlto'))
                        //$state.go('Default');
                        $injector.get('$state').go(rejection.headers('urlto'));
                        //$location.path(rejection.headers('urlto'));
                }

            }
            return $q.reject(rejection);
        }

        authInterceptorServiceFactory.request = _request;
        authInterceptorServiceFactory.responseError = _responseError;

        return authInterceptorServiceFactory;
    }]);