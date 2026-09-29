
'use strict';

var serviceBase = '/';
var MetronicApp = angular.module('Login', ['LocalStorageModule', 'toaster', 'ngAnimate']).constant('ngAuthSettings', {
    apiServiceBaseUri: serviceBase,
    clientId: 'ngAuthApp'
}).
    config(['$httpProvider', function ($httpProvider) {
        $httpProvider.interceptors.push('authInterceptorService');
    }]);



