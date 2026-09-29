
MetronicApp.factory('authService', ['$location', '$http', '$q', 'localStorageService', function ($location,$http, $q, localStorageService) {
    var serviceBase = '/';// 'http://ngauthenticationapi.azurewebsites.net/';
    var authServiceFactory = {};

    var _authentication = {
        isAuth: false,
        userName: "", Role: ""
    };

    var _login = function (loginData) {



        var deferred = $q.defer();

        //$http.get('/api/login/AuthUser?username=' + loginData.username + '&password=' + loginData.password + '&role=' + loginData.Role)
        //    .success(function (response, status, headers, config) {
        //        localStorageService.set('authorizationData', { token: response.access_token, userName: loginData.userName });

        //        _authentication.isAuth = true;
        //        _authentication.userName = loginData.userName;
        //        _authentication.Role=loginData.Role;
        //        deferred.resolve(response);


        //    }).error(function (err, status) {
        //        _logOut();
        //        deferred.reject(err);
        //    });

        var data = "grant_type=password&username=" + loginData.UserName + "&password=" + loginData.Password;

        $http.post(serviceBase + 'token', data, { headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'UserName': _fillAuthData().userName } }).success(function (response) {

            localStorageService.set('authorizationData', { token: response.access_token, userName: loginData.UserName, Role: loginData.Role });

            _authentication.isAuth = true;
            _authentication.userName = loginData.userName;
            _authentication.Role = loginData.Role;
            deferred.resolve(response);

        }).error(function (err, status) {
            if (status == "302") {
                //toaster.pop('error', "", "Invalid Data");
                $location.path(err);
            }
            else {
                _logOut();
                if (status == "406") {
                    //toaster.pop('error', "", "Invalid Data");
                    alert("Invalid Data");
                }
                deferred.reject(err);
            }
        
           
        });

        return deferred.promise;

    };

    var _Imporsonate = function (loginData) {



        var deferred = $q.defer();

        //$http.get('/api/login/AuthUser?username=' + loginData.username + '&password=' + loginData.password + '&role=' + loginData.Role)
        //    .success(function (response, status, headers, config) {
        //        localStorageService.set('authorizationData', { token: response.access_token, userName: loginData.userName });

        //        _authentication.isAuth = true;
        //        _authentication.userName = loginData.userName;
        //        _authentication.Role=loginData.Role;
        //        deferred.resolve(response);


        //    }).error(function (err, status) {
        //        _logOut();
        //        deferred.reject(err);
        //    });
        //alert('ddd');
        var data = "grant_type=password&username=" + loginData.username;

        $http.post(serviceBase + 'Imporsonate?Role', data, { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }).success(function (response) {

            localStorageService.set('authorizationData', { token: response.access_token, userName: loginData.username, Role: response.Role });

            _authentication.isAuth = true;
            _authentication.userName = loginData.userName;
            _authentication.Role = response.Role;
            deferred.resolve(response);

        }).error(function (err, status) {
            _logOut();

            deferred.reject(err);
        });

        return deferred.promise;

    };
  
    var _logOut = function () {
        
        
        localStorageService.remove('authorizationData');
        var g_token = localStorageService.get('Google_token');
        
        google.accounts.oauth2.revoke(g_token);
       
        $http.get('/api/login/SignOut')
           .success(function (data, status, headers, config) {
   _authentication.isAuth = false;
        _authentication.userName = "";
        _authentication.useRefreshTokens = false;

           });
     
    
    };

    var _fillAuthData = function () {

        var authData = localStorageService.get('authorizationData');
        if (authData) {
            _authentication.isAuth = true;
            _authentication.userName = authData.userName;
            _authentication.Role = authData.Role;

        }

    }
    var _obtainAccessToken = function (externalData) {

        var deferred = $q.defer();

        $http.get(serviceBase + 'api/account/ObtainLocalAccessToken', { params: { provider: externalData.provider, externalAccessToken: externalData.externalAccessToken, isMobile: true } }).success(function (response) {

            localStorageService.set('authorizationData', { token: response.access_token, userName: response.userName, refreshToken: "", useRefreshTokens: false });
            localStorageService.set('Google_token', externalData.externalAccessToken );

            _authentication.isAuth = true;
            _authentication.userName = response.userName;
            _authentication.useRefreshTokens = false;

            deferred.resolve(response);

        }).error(function (err, status) {
            _logOut();
            deferred.reject(err);
        });

        return deferred.promise;

    };

    authServiceFactory.Imporsonate = _Imporsonate;
    authServiceFactory.login = _login;
    authServiceFactory.logOut = _logOut;
    authServiceFactory.obtainAccessToken = _obtainAccessToken;
    authServiceFactory.fillAuthData = _fillAuthData;
    authServiceFactory.authentication = _authentication;

    return authServiceFactory;
}]);

//app.factory('authInterceptorService', ['$q', '$location', 'localStorageService', function ($q, $location, localStorageService) {

//    var authInterceptorServiceFactory = {};

//    var _request = function (config) {

//        config.headers = config.headers || {};

//        var authData = localStorageService.get('authorizationData');
//        if (authData) {
//            config.headers.Authorization = 'Bearer ' + authData.token;
//        }

//        return config;
//    }

//    var _responseError = function (rejection) {
//        if (rejection.status === 401) {
//            //  $location.path('/login');
//            window.location = '/UI/Modules/login/SignOut.html';
//        }
//        return $q.reject(rejection);
//    }

//    authInterceptorServiceFactory.request = _request;
//    authInterceptorServiceFactory.responseError = _responseError;

//    return authInterceptorServiceFactory;
//}]);

//app.config(function ($httpProvider) {
//    $httpProvider.interceptors.push('authInterceptorService');
//});
