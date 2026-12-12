"""Configure PyMySQL as MySQLdb drop-in before Django loads database backends."""
import pymysql

pymysql.version_info = (2, 2, 1, 'final', 0)
pymysql.install_as_MySQLdb()
